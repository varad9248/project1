-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- User profiles table (extends Supabase auth.users)
CREATE TABLE public.user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    date_of_birth DATE,
    address TEXT,
    state TEXT,
    district TEXT,
    pincode TEXT,
    farmer_id TEXT UNIQUE,
    aadhar_number TEXT,
    pan_number TEXT,
    bank_account_number TEXT,
    bank_ifsc_code TEXT,
    profile_image_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Farm boundaries table
CREATE TABLE public.farm_boundaries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    coordinates JSONB NOT NULL, -- Array of lat/lng points
    area_hectares DECIMAL(10,4) NOT NULL,
    crop_type TEXT,
    soil_type TEXT,
    irrigation_type TEXT,
    survey_number TEXT,
    revenue_village TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insurance policies master table
CREATE TABLE public.insurance_policies (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    crop_types TEXT[] NOT NULL, -- Array of supported crops
    coverage_type TEXT NOT NULL, -- 'weather', 'pest', 'disease', 'comprehensive'
    base_premium_rate DECIMAL(5,4) NOT NULL, -- Rate per hectare
    max_coverage_amount DECIMAL(12,2) NOT NULL,
    min_coverage_amount DECIMAL(12,2) NOT NULL,
    duration_months INTEGER NOT NULL,
    features TEXT[] NOT NULL,
    terms_conditions TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User purchased policies
CREATE TABLE public.user_policies (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    policy_id UUID REFERENCES public.insurance_policies(id) ON DELETE CASCADE NOT NULL,
    farm_boundary_id UUID REFERENCES public.farm_boundaries(id) ON DELETE CASCADE NOT NULL,
    policy_number TEXT UNIQUE NOT NULL,
    coverage_amount DECIMAL(12,2) NOT NULL,
    premium_amount DECIMAL(10,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'claimed')),
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'overdue', 'failed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Claims table
CREATE TABLE public.claims (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    policy_id UUID REFERENCES public.user_policies(id) ON DELETE CASCADE NOT NULL,
    claim_number TEXT UNIQUE NOT NULL,
    claim_type TEXT NOT NULL CHECK (claim_type IN ('drought', 'flood', 'pest', 'disease', 'hail', 'fire', 'other')),
    crop_affected TEXT NOT NULL,
    farm_plot TEXT NOT NULL,
    incident_date DATE NOT NULL,
    estimated_loss DECIMAL(12,2),
    claimed_amount DECIMAL(12,2),
    approved_amount DECIMAL(12,2),
    damage_description TEXT NOT NULL,
    status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'investigating', 'approved', 'rejected', 'paid')),
    rejection_reason TEXT,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Evidence files for claims
CREATE TABLE public.claim_evidence (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL, -- 'photo', 'video', 'document'
    file_size INTEGER,
    description TEXT,
    location_coordinates JSONB, -- {lat, lng} where photo was taken
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments table
CREATE TABLE public.payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    policy_id UUID REFERENCES public.user_policies(id) ON DELETE CASCADE,
    claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
    payment_type TEXT NOT NULL CHECK (payment_type IN ('premium', 'claim_payout')),
    amount DECIMAL(12,2) NOT NULL,
    currency TEXT DEFAULT 'INR',
    payment_method TEXT, -- 'upi', 'card', 'bank_transfer', 'wallet'
    payment_gateway TEXT, -- 'razorpay', 'stripe', etc.
    gateway_payment_id TEXT,
    gateway_order_id TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    transaction_date TIMESTAMPTZ DEFAULT NOW(),
    reference_number TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications table
CREATE TABLE public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('weather_alert', 'claim_update', 'payment_due', 'policy_expiry', 'general')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    is_read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    metadata JSONB, -- Additional data like claim_id, policy_id, etc.
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

-- Weather data cache (for risk assessment)
CREATE TABLE public.weather_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    location_coordinates JSONB NOT NULL, -- {lat, lng}
    location_name TEXT,
    date DATE NOT NULL,
    temperature_max DECIMAL(5,2),
    temperature_min DECIMAL(5,2),
    humidity DECIMAL(5,2),
    rainfall DECIMAL(8,2),
    wind_speed DECIMAL(6,2),
    weather_condition TEXT,
    risk_score INTEGER DEFAULT 0, -- 0-100 risk score
    data_source TEXT DEFAULT 'openweather',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(location_coordinates, date)
);

-- Admin users table
CREATE TABLE public.admin_users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'agent', 'reviewer')),
    permissions JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_user_policies_user_id ON public.user_policies(user_id);
CREATE INDEX idx_user_policies_status ON public.user_policies(status);
CREATE INDEX idx_claims_user_id ON public.claims(user_id);
CREATE INDEX idx_claims_status ON public.claims(status);
CREATE INDEX idx_claims_incident_date ON public.claims(incident_date);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_weather_data_coordinates ON public.weather_data USING gin(location_coordinates);
CREATE INDEX idx_weather_data_date ON public.weather_data(date);
CREATE INDEX idx_farm_boundaries_user_id ON public.farm_boundaries(user_id);
CREATE INDEX idx_claim_evidence_claim_id ON public.claim_evidence(claim_id);
CREATE INDEX idx_payments_user_id ON public.payments(user_id);
CREATE INDEX idx_payments_status ON public.payments(status);
