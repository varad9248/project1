# 🚀 API Integration Guide - Agri-Shield

## ✅ **COMPLETED INTEGRATION**

Your React Native app has been successfully integrated with the Supabase database! All mock data has been replaced with real API calls.

### **🔧 What's Been Implemented:**

#### **1. Database Service Layer**
- **📁 `/lib/database.types.ts`** - Complete TypeScript types for database
- **📁 `/services/`** - Full API service layer with 5 service classes:
  - `PolicyService` - Insurance policies and purchases
  - `ClaimService` - Claims management and evidence
  - `FarmService` - Farm boundary mapping and validation
  - `UserService` - User profiles and authentication
  - `NotificationService` - Real-time notifications

#### **2. Updated Screens with Real Data:**
- ✅ **Dashboard** (`/app/(tabs)/index.tsx`) - Real statistics and notifications
- ✅ **Policies** (`/app/(tabs)/policies.tsx`) - Database-driven policy catalog
- ✅ **Claims** (`/app/(tabs)/claims.tsx`) - Real claims submission and tracking
- ✅ **Farm Map** (`/app/(tabs)/farm-map.tsx`) - Persistent farm boundary storage

### **🎯 Key Features Now Working:**

#### **Dashboard Screen:**
- Real-time policy and claim statistics
- Live notifications from database
- Quick action navigation
- Auto-refresh functionality

#### **Policies Screen:**
- Dynamic policy loading from database
- Policy comparison and selection
- Premium calculation with risk factors
- Purchase workflow integration

#### **Claims Screen:**
- Submit claims to database
- Real-time status tracking
- Evidence upload capability
- Status-based UI updates

#### **Farm Mapping:**
- GPS-based boundary creation
- Persistent storage of farm plots
- Area calculation and validation
- Coordinate validation and error handling

---

## 🔧 **SETUP INSTRUCTIONS**

### **1. Environment Configuration**
Create a `.env` file with your Supabase credentials:

```bash
# Copy the example file
cp env.example .env

# Edit with your actual Supabase credentials
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### **2. Verify Database Setup**
Ensure all migrations have been run in your Supabase project:
- ✅ `001_initial_schema.sql` - Core tables created
- ✅ `002_rls_policies.sql` - Security policies active
- ✅ `003_functions_triggers.sql` - Database functions working
- ✅ `004_seed_data.sql` - Sample data loaded
- ✅ `005_storage_buckets.sql` - File storage configured

### **3. Test the Integration**

#### **Start the App:**
```bash
cd project
npm start
# or
expo start
```

#### **Test Each Feature:**
1. **Register/Login** - Creates user profile automatically
2. **Dashboard** - Should show real statistics (0 initially)
3. **Policies** - Should load 5 sample policies from database
4. **Farm Map** - Draw and save farm boundaries
5. **Claims** - Submit claims for your saved policies

---

## 📊 **API Usage Examples**

### **PolicyService Usage:**
```typescript
import { PolicyService } from '@/services';

// Get available policies
const policies = await PolicyService.getAvailablePolicies();

// Calculate premium
const premium = await PolicyService.calculatePremium(
  policyId, 
  areaHectares, 
  locationCoordinates
);

// Purchase policy
const userPolicy = await PolicyService.purchasePolicy({
  userId: user.id,
  policyId: selectedPolicy.id,
  farmBoundaryId: selectedFarm.id,
  coverageAmount: 150000,
  premiumAmount: calculatedPremium,
  startDate: '2024-01-01',
  endDate: '2024-12-31'
});
```

### **ClaimService Usage:**
```typescript
import { ClaimService } from '@/services';

// Submit new claim
const claim = await ClaimService.submitClaim({
  userId: user.id,
  policyId: userPolicy.id,
  claimType: 'drought',
  cropAffected: 'Rice',
  farmPlot: 'Plot A',
  incidentDate: '2024-01-15',
  estimatedLoss: 50000,
  damageDescription: 'Severe drought damage...'
});

// Upload evidence
await ClaimService.uploadEvidence(claim.id, [
  {
    fileName: 'damage_photo.jpg',
    fileUrl: 'https://storage.url/photo.jpg',
    fileType: 'photo',
    description: 'Crop damage photo'
  }
]);
```

### **FarmService Usage:**
```typescript
import { FarmService } from '@/services';

// Create farm boundary
const farmBoundary = await FarmService.createFarmBoundary({
  userId: user.id,
  name: 'North Field',
  coordinates: [
    { latitude: 19.0760, longitude: 72.8777 },
    { latitude: 19.0761, longitude: 72.8778 },
    { latitude: 19.0762, longitude: 72.8777 }
  ],
  areaHectares: 2.5,
  cropType: 'Rice'
});

// Validate coordinates
const validation = FarmService.validateBoundaryCoordinates(coordinates);
if (!validation.isValid) {
  console.log('Errors:', validation.errors);
}
```

### **NotificationService Usage:**
```typescript
import { NotificationService } from '@/services';

// Get user notifications
const notifications = await NotificationService.getUserNotifications(user.id);

// Create weather alert
await NotificationService.createWeatherAlert(
  user.id,
  'Heavy Rain',
  'Mumbai',
  'high'
);

// Subscribe to real-time notifications
const unsubscribe = NotificationService.subscribeToNotifications(
  user.id,
  (notification) => {
    console.log('New notification:', notification);
  }
);
```

---

## 🚨 **IMPORTANT NOTES**

### **Data Flow:**
1. **User registers** → Profile created in `user_profiles`
2. **User maps farm** → Boundary stored in `farm_boundaries`
3. **User buys policy** → Record in `user_policies`
4. **User files claim** → Entry in `claims` table
5. **Status updates** → Automatic notifications created

### **Security:**
- ✅ **Row Level Security** enabled on all tables
- ✅ **User isolation** - users can only see their own data
- ✅ **Admin access** - separate policies for admin operations
- ✅ **File storage** - secure bucket-level permissions

### **Error Handling:**
- All services include try/catch blocks
- User-friendly error messages
- Console logging for debugging
- Graceful fallbacks for failed operations

---

## 🎯 **NEXT STEPS**

Your API integration is complete! Ready for:

1. **🌤️ Weather Integration** - Add real weather data for risk assessment
2. **💳 Payment Gateway** - Implement Razorpay/Stripe for premium payments
3. **📱 Push Notifications** - Enable real-time alerts
4. **📊 Admin Panel** - Build web interface for policy management
5. **🧪 Testing** - Add comprehensive test coverage

**The foundation is solid - you can now build advanced features on top of this robust API layer!** 🚀
