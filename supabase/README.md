# Agri-Shield Database Setup

This directory contains all the database migrations and configuration for the Agri-Shield crop insurance platform.

## 🗄️ Database Schema Overview

### Core Tables

1. **user_profiles** - Extended user information beyond Supabase auth
2. **farm_boundaries** - GPS coordinates and farm plot information
3. **insurance_policies** - Available insurance products
4. **user_policies** - Purchased policies by users
5. **claims** - Insurance claims with evidence
6. **claim_evidence** - Files uploaded as claim proof
7. **payments** - Premium payments and claim payouts
8. **notifications** - In-app notifications
9. **weather_data** - Weather information for risk assessment
10. **admin_users** - Admin panel access control

## 🚀 Setup Instructions

### 1. Local Development (with Supabase CLI)

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize Supabase in your project
supabase init

# Start local Supabase stack
supabase start

# Run migrations
supabase db reset
```

### 2. Production Setup (Supabase Cloud)

1. **Create a new project** on [supabase.com](https://supabase.com)

2. **Run migrations** in the SQL editor:
   - Copy and run `001_initial_schema.sql`
   - Copy and run `002_rls_policies.sql`
   - Copy and run `003_functions_triggers.sql`
   - Copy and run `004_seed_data.sql`
   - Copy and run `005_storage_buckets.sql`

3. **Configure environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your Supabase credentials
   ```

## 🔐 Security Features

- **Row Level Security (RLS)** enabled on all tables
- **User isolation** - users can only access their own data
- **Admin bypass policies** for administrative operations
- **Secure file storage** with bucket-level permissions

## 📊 Key Features

### Automated Number Generation
- Policy numbers: `AGS2024000001`
- Claim numbers: `CLM2024000001`

### Smart Premium Calculation
- Base rate per hectare from policy
- Weather risk multiplier based on historical data
- Location-based risk assessment

### Notification System
- Automated notifications for claim status changes
- Weather alerts and policy reminders
- Push notification ready

### File Storage
- **profile-images** (public) - User profile pictures
- **claim-evidence** (private) - Claim photos/videos
- **policy-documents** (private) - Policy PDFs
- **farm-documents** (private) - Farm certificates

## 🛠️ Database Functions

### Core Functions
- `calculate_premium()` - Smart premium calculation
- `check_policy_eligibility()` - Policy eligibility validation
- `generate_policy_number()` - Auto policy numbering
- `generate_claim_number()` - Auto claim numbering
- `create_notification()` - Notification creation

### Usage Examples

```sql
-- Calculate premium for a policy
SELECT public.calculate_premium(
    'policy-uuid',
    5.5, -- area in hectares
    '{"lat": 19.0760, "lng": 72.8777}'::jsonb
);

-- Check if user can purchase policy
SELECT public.check_policy_eligibility(
    'user-uuid',
    'policy-uuid',
    'farm-boundary-uuid'
);

-- Create a notification
SELECT public.create_notification(
    'user-uuid',
    'Weather Alert',
    'Heavy rainfall expected in your area.',
    'weather_alert',
    'high'
);
```

## 📈 Sample Data

The `004_seed_data.sql` includes:
- 5 sample insurance policies
- Weather data for Mumbai, Delhi, Bangalore
- Notification templates and examples

## 🔄 Migration Guide

To add new features:

1. Create new migration file: `006_feature_name.sql`
2. Add your schema changes
3. Test locally with `supabase db reset`
4. Deploy to production via Supabase dashboard

## 🎯 Next Steps

After running migrations:

1. **Create admin user** in Supabase Auth
2. **Update admin_users table** with the auth user ID
3. **Configure storage buckets** in Supabase dashboard
4. **Set up environment variables** in your app
5. **Test API endpoints** with the provided service functions

## 📞 Support

For database-related issues:
- Check Supabase logs in the dashboard
- Verify RLS policies are working correctly
- Test functions with SQL queries before app integration
