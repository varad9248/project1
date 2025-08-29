-- Insert sample insurance policies
INSERT INTO public.insurance_policies (
    id,
    name,
    description,
    crop_types,
    coverage_type,
    base_premium_rate,
    max_coverage_amount,
    min_coverage_amount,
    duration_months,
    features,
    terms_conditions,
    is_active,
    is_popular
) VALUES
(
    uuid_generate_v4(),
    'Comprehensive Crop Cover',
    'Complete protection against weather-related damages, pest attacks, and market price fluctuations',
    ARRAY['Rice', 'Wheat', 'Sugarcane', 'Cotton'],
    'comprehensive',
    0.08, -- 8% of coverage amount per hectare
    500000.00,
    50000.00,
    6,
    ARRAY['Weather Protection', 'Pest Coverage', 'Market Price Protection', 'Fire Coverage', '24/7 Support'],
    'Terms and conditions apply. Coverage subject to verification and inspection.',
    true,
    true
),
(
    uuid_generate_v4(),
    'Weather Shield Plus',
    'Specialized protection against weather extremes including drought, flood, and hail damage',
    ARRAY['Rice', 'Wheat', 'Maize', 'Bajra', 'Jowar'],
    'weather',
    0.06, -- 6% of coverage amount per hectare
    300000.00,
    30000.00,
    4,
    ARRAY['Drought Protection', 'Flood Coverage', 'Hail Protection', 'Cyclone Coverage'],
    'Weather-based coverage with satellite monitoring. Claims processed within 72 hours.',
    true,
    false
),
(
    uuid_generate_v4(),
    'Basic Farm Protection',
    'Essential coverage for small farmers against basic weather risks',
    ARRAY['Rice', 'Wheat', 'Cotton', 'Groundnut'],
    'weather',
    0.04, -- 4% of coverage amount per hectare
    150000.00,
    20000.00,
    6,
    ARRAY['Basic Weather Protection', 'Fire Coverage', 'Government Subsidy Eligible'],
    'Subsidized policy for small and marginal farmers. Maximum 2 hectares per policy.',
    true,
    false
),
(
    uuid_generate_v4(),
    'Premium Crop Guard',
    'Advanced protection with AI-powered risk assessment and instant payouts',
    ARRAY['Rice', 'Wheat', 'Sugarcane', 'Cotton', 'Soybean'],
    'comprehensive',
    0.10, -- 10% of coverage amount per hectare
    1000000.00,
    100000.00,
    12,
    ARRAY['AI Risk Assessment', 'Satellite Monitoring', 'Instant Payouts', 'Price Guarantee', 'Yield Protection'],
    'Premium policy with advanced technology integration. Instant claim settlement through smart contracts.',
    true,
    true
),
(
    uuid_generate_v4(),
    'Organic Crop Special',
    'Specialized coverage for organic farming with enhanced rates for certified organic crops',
    ARRAY['Rice', 'Wheat', 'Cotton', 'Vegetables', 'Spices'],
    'comprehensive',
    0.07, -- 7% of coverage amount per hectare
    400000.00,
    40000.00,
    8,
    ARRAY['Organic Certification Bonus', 'Sustainable Farming Incentives', 'Quality Premium Coverage'],
    'Special rates for certified organic farmers. Additional benefits for sustainable practices.',
    true,
    false
);

-- Insert sample weather data for different regions
INSERT INTO public.weather_data (
    location_coordinates,
    location_name,
    date,
    temperature_max,
    temperature_min,
    humidity,
    rainfall,
    wind_speed,
    weather_condition,
    risk_score,
    data_source
) VALUES
-- Mumbai region data
('{"lat": 19.0760, "lng": 72.8777}', 'Mumbai', CURRENT_DATE - INTERVAL '1 day', 32.5, 24.2, 78.5, 0.0, 12.3, 'Clear', 25, 'openweather'),
('{"lat": 19.0760, "lng": 72.8777}', 'Mumbai', CURRENT_DATE - INTERVAL '2 days', 31.8, 23.8, 82.1, 2.3, 8.7, 'Light Rain', 35, 'openweather'),
('{"lat": 19.0760, "lng": 72.8777}', 'Mumbai', CURRENT_DATE - INTERVAL '3 days', 30.2, 22.5, 85.6, 15.8, 15.2, 'Moderate Rain', 60, 'openweather'),

-- Delhi region data
('{"lat": 28.7041, "lng": 77.1025}', 'Delhi', CURRENT_DATE - INTERVAL '1 day', 28.5, 18.2, 65.5, 0.0, 8.3, 'Hazy', 30, 'openweather'),
('{"lat": 28.7041, "lng": 77.1025}', 'Delhi', CURRENT_DATE - INTERVAL '2 days', 29.8, 19.8, 58.1, 0.0, 6.7, 'Clear', 20, 'openweather'),
('{"lat": 28.7041, "lng": 77.1025}', 'Delhi', CURRENT_DATE - INTERVAL '3 days', 27.2, 17.5, 72.6, 1.2, 12.2, 'Partly Cloudy', 25, 'openweather'),

-- Bangalore region data
('{"lat": 12.9716, "lng": 77.5946}', 'Bangalore', CURRENT_DATE - INTERVAL '1 day', 26.5, 19.2, 72.5, 0.0, 9.3, 'Pleasant', 15, 'openweather'),
('{"lat": 12.9716, "lng": 77.5946}', 'Bangalore', CURRENT_DATE - INTERVAL '2 days', 25.8, 18.8, 75.1, 3.3, 7.7, 'Light Rain', 25, 'openweather'),
('{"lat": 12.9716, "lng": 77.5946}', 'Bangalore', CURRENT_DATE - INTERVAL '3 days', 24.2, 17.5, 80.6, 8.8, 11.2, 'Moderate Rain', 40, 'openweather');

-- Create sample admin user (you'll need to create this user in Supabase Auth first)
-- This is just a placeholder - you'll need to replace with actual auth user ID
-- INSERT INTO public.admin_users (
--     user_id,
--     email,
--     full_name,
--     role,
--     permissions,
--     is_active
-- ) VALUES (
--     'REPLACE_WITH_ACTUAL_AUTH_USER_ID',
--     'admin@agrishield.com',
--     'System Administrator',
--     'super_admin',
--     '["users:read", "users:write", "policies:read", "policies:write", "claims:read", "claims:write", "analytics:read"]'::jsonb,
--     true
-- );

-- Sample notification templates (these would be created by system events)
-- These are examples of what notifications might look like
/*
Examples of notifications that would be created by the system:

-- Weather alerts
SELECT public.create_notification(
    'user_uuid_here',
    'Weather Alert',
    'Heavy rainfall expected in your area. Monitor your crops closely.',
    'weather_alert',
    'high',
    '/farm-map',
    '{"weather_type": "heavy_rain", "risk_level": "high"}'::jsonb,
    NOW() + INTERVAL '7 days'
);

-- Policy expiry reminders
SELECT public.create_notification(
    'user_uuid_here',
    'Policy Expiring Soon',
    'Your Comprehensive Crop Cover policy will expire in 30 days.',
    'policy_expiry',
    'medium',
    '/policies',
    '{"policy_id": "policy_uuid_here", "days_remaining": 30}'::jsonb,
    NOW() + INTERVAL '30 days'
);

-- Payment due notifications
SELECT public.create_notification(
    'user_uuid_here',
    'Premium Payment Due',
    'Your premium payment of ₹12,000 is due tomorrow.',
    'payment_due',
    'high',
    '/payments',
    '{"amount": 12000, "due_date": "2024-02-15"}'::jsonb,
    NOW() + INTERVAL '1 day'
);
*/
