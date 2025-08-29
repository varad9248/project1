-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to all relevant tables
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_farm_boundaries_updated_at 
    BEFORE UPDATE ON public.farm_boundaries
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_policies_updated_at 
    BEFORE UPDATE ON public.insurance_policies
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_policies_updated_at 
    BEFORE UPDATE ON public.user_policies
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_claims_updated_at 
    BEFORE UPDATE ON public.claims
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payments_updated_at 
    BEFORE UPDATE ON public.payments
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at 
    BEFORE UPDATE ON public.admin_users
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate policy number
CREATE OR REPLACE FUNCTION public.generate_policy_number()
RETURNS TEXT AS $$
DECLARE
    counter INTEGER;
    year_suffix TEXT;
BEGIN
    year_suffix := EXTRACT(YEAR FROM NOW())::TEXT;
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(policy_number FROM 4 FOR 6) AS INTEGER)), 0) + 1
    INTO counter
    FROM public.user_policies
    WHERE policy_number LIKE 'AGS' || year_suffix || '%';
    
    RETURN 'AGS' || year_suffix || LPAD(counter::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to generate claim number
CREATE OR REPLACE FUNCTION public.generate_claim_number()
RETURNS TEXT AS $$
DECLARE
    counter INTEGER;
    year_suffix TEXT;
BEGIN
    year_suffix := EXTRACT(YEAR FROM NOW())::TEXT;
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(claim_number FROM 4 FOR 6) AS INTEGER)), 0) + 1
    INTO counter
    FROM public.claims
    WHERE claim_number LIKE 'CLM' || year_suffix || '%';
    
    RETURN 'CLM' || year_suffix || LPAD(counter::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate policy number
CREATE OR REPLACE FUNCTION public.set_policy_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.policy_number IS NULL OR NEW.policy_number = '' THEN
        NEW.policy_number := public.generate_policy_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_policy_number_trigger
    BEFORE INSERT ON public.user_policies
    FOR EACH ROW EXECUTE FUNCTION public.set_policy_number();

-- Trigger to auto-generate claim number
CREATE OR REPLACE FUNCTION public.set_claim_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.claim_number IS NULL OR NEW.claim_number = '' THEN
        NEW.claim_number := public.generate_claim_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_claim_number_trigger
    BEFORE INSERT ON public.claims
    FOR EACH ROW EXECUTE FUNCTION public.set_claim_number();

-- Function to calculate premium based on area and risk factors
CREATE OR REPLACE FUNCTION public.calculate_premium(
    policy_id UUID,
    area_hectares DECIMAL,
    location_coordinates JSONB DEFAULT NULL
)
RETURNS DECIMAL AS $$
DECLARE
    base_rate DECIMAL;
    calculated_premium DECIMAL;
    risk_multiplier DECIMAL := 1.0;
    avg_risk_score DECIMAL;
BEGIN
    -- Get base premium rate from policy
    SELECT base_premium_rate INTO base_rate
    FROM public.insurance_policies
    WHERE id = policy_id;
    
    -- Calculate base premium
    calculated_premium := base_rate * area_hectares;
    
    -- Apply risk multiplier based on weather data if location provided
    IF location_coordinates IS NOT NULL THEN
        SELECT AVG(risk_score) INTO avg_risk_score
        FROM public.weather_data
        WHERE location_coordinates = calculate_premium.location_coordinates
        AND date >= CURRENT_DATE - INTERVAL '365 days';
        
        IF avg_risk_score IS NOT NULL THEN
            risk_multiplier := 1.0 + (avg_risk_score / 100.0) * 0.5; -- Max 50% increase
        END IF;
    END IF;
    
    RETURN ROUND(calculated_premium * risk_multiplier, 2);
END;
$$ LANGUAGE plpgsql;

-- Function to check policy eligibility
CREATE OR REPLACE FUNCTION public.check_policy_eligibility(
    user_id UUID,
    policy_id UUID,
    farm_boundary_id UUID
)
RETURNS JSONB AS $$
DECLARE
    result JSONB := '{"eligible": true, "reasons": []}'::JSONB;
    policy_crop_types TEXT[];
    farm_crop_type TEXT;
    existing_policy_count INTEGER;
BEGIN
    -- Check if farm boundary belongs to user
    IF NOT EXISTS (
        SELECT 1 FROM public.farm_boundaries 
        WHERE id = farm_boundary_id AND user_id = check_policy_eligibility.user_id
    ) THEN
        result := jsonb_set(result, '{eligible}', 'false');
        result := jsonb_set(result, '{reasons}', 
            jsonb_build_array('Farm boundary does not belong to user'));
        RETURN result;
    END IF;
    
    -- Get policy crop types and farm crop type
    SELECT crop_types INTO policy_crop_types
    FROM public.insurance_policies
    WHERE id = policy_id;
    
    SELECT crop_type INTO farm_crop_type
    FROM public.farm_boundaries
    WHERE id = farm_boundary_id;
    
    -- Check crop compatibility
    IF farm_crop_type IS NOT NULL AND NOT farm_crop_type = ANY(policy_crop_types) THEN
        result := jsonb_set(result, '{eligible}', 'false');
        result := jsonb_set(result, '{reasons}', 
            result->'reasons' || jsonb_build_array('Crop type not covered by this policy'));
    END IF;
    
    -- Check for existing active policies on same farm boundary
    SELECT COUNT(*) INTO existing_policy_count
    FROM public.user_policies
    WHERE user_id = check_policy_eligibility.user_id
    AND farm_boundary_id = check_policy_eligibility.farm_boundary_id
    AND status = 'active'
    AND end_date > CURRENT_DATE;
    
    IF existing_policy_count > 0 THEN
        result := jsonb_set(result, '{eligible}', 'false');
        result := jsonb_set(result, '{reasons}', 
            result->'reasons' || jsonb_build_array('Active policy already exists for this farm boundary'));
    END IF;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to create notification
CREATE OR REPLACE FUNCTION public.create_notification(
    user_id UUID,
    title TEXT,
    message TEXT,
    notification_type TEXT DEFAULT 'general',
    priority TEXT DEFAULT 'medium',
    action_url TEXT DEFAULT NULL,
    metadata JSONB DEFAULT NULL,
    expires_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    notification_id UUID;
BEGIN
    INSERT INTO public.notifications (
        user_id, title, message, type, priority, action_url, metadata, expires_at
    ) VALUES (
        user_id, title, message, notification_type, priority, action_url, metadata, expires_at
    ) RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update claim status with notifications
CREATE OR REPLACE FUNCTION public.update_claim_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Send notification when claim status changes
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        PERFORM public.create_notification(
            NEW.user_id,
            'Claim Status Updated',
            'Your claim ' || NEW.claim_number || ' status has been changed to ' || NEW.status,
            'claim_update',
            'high',
            '/claims/' || NEW.id,
            jsonb_build_object('claim_id', NEW.id, 'old_status', OLD.status, 'new_status', NEW.status)
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER claim_status_notification_trigger
    AFTER UPDATE ON public.claims
    FOR EACH ROW EXECUTE FUNCTION public.update_claim_status();
