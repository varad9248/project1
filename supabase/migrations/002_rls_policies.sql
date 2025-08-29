-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_boundaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- User Profiles RLS Policies
CREATE POLICY "Users can view own profile" ON public.user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Farm Boundaries RLS Policies
CREATE POLICY "Users can manage own farm boundaries" ON public.farm_boundaries
    FOR ALL USING (auth.uid() = user_id);

-- Insurance Policies RLS Policies (read-only for users)
CREATE POLICY "Anyone can view active policies" ON public.insurance_policies
    FOR SELECT USING (is_active = true);

-- User Policies RLS Policies
CREATE POLICY "Users can view own policies" ON public.user_policies
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own policies" ON public.user_policies
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Claims RLS Policies
CREATE POLICY "Users can manage own claims" ON public.claims
    FOR ALL USING (auth.uid() = user_id);

-- Claim Evidence RLS Policies
CREATE POLICY "Users can manage evidence for own claims" ON public.claim_evidence
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.claims 
            WHERE claims.id = claim_evidence.claim_id 
            AND claims.user_id = auth.uid()
        )
    );

-- Payments RLS Policies
CREATE POLICY "Users can view own payments" ON public.payments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments" ON public.payments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Notifications RLS Policies
CREATE POLICY "Users can manage own notifications" ON public.notifications
    FOR ALL USING (auth.uid() = user_id);

-- Weather Data RLS Policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view weather data" ON public.weather_data
    FOR SELECT USING (auth.role() = 'authenticated');

-- Admin Users RLS Policies
CREATE POLICY "Only admins can view admin users" ON public.admin_users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Admin bypass policies (for admin operations)
CREATE POLICY "Admins can view all user profiles" ON public.user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

CREATE POLICY "Admins can view all policies" ON public.user_policies
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

CREATE POLICY "Admins can manage all claims" ON public.claims
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

CREATE POLICY "Admins can view all payments" ON public.payments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

CREATE POLICY "Admins can manage insurance policies" ON public.insurance_policies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.admin_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );
