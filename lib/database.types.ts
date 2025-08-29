// Database types generated from Supabase schema
export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          phone_number: string | null;
          date_of_birth: string | null;
          address: string | null;
          state: string | null;
          district: string | null;
          pincode: string | null;
          farmer_id: string | null;
          aadhar_number: string | null;
          pan_number: string | null;
          bank_account_number: string | null;
          bank_ifsc_code: string | null;
          profile_image_url: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          phone_number?: string | null;
          date_of_birth?: string | null;
          address?: string | null;
          state?: string | null;
          district?: string | null;
          pincode?: string | null;
          farmer_id?: string | null;
          aadhar_number?: string | null;
          pan_number?: string | null;
          bank_account_number?: string | null;
          bank_ifsc_code?: string | null;
          profile_image_url?: string | null;
          is_verified?: boolean;
        };
        Update: {
          full_name?: string;
          phone_number?: string | null;
          date_of_birth?: string | null;
          address?: string | null;
          state?: string | null;
          district?: string | null;
          pincode?: string | null;
          farmer_id?: string | null;
          aadhar_number?: string | null;
          pan_number?: string | null;
          bank_account_number?: string | null;
          bank_ifsc_code?: string | null;
          profile_image_url?: string | null;
          is_verified?: boolean;
        };
      };
      farm_boundaries: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          coordinates: any; // JSONB
          area_hectares: number;
          crop_type: string | null;
          soil_type: string | null;
          irrigation_type: string | null;
          survey_number: string | null;
          revenue_village: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          coordinates: any;
          area_hectares: number;
          crop_type?: string | null;
          soil_type?: string | null;
          irrigation_type?: string | null;
          survey_number?: string | null;
          revenue_village?: string | null;
        };
        Update: {
          name?: string;
          coordinates?: any;
          area_hectares?: number;
          crop_type?: string | null;
          soil_type?: string | null;
          irrigation_type?: string | null;
          survey_number?: string | null;
          revenue_village?: string | null;
        };
      };
      insurance_policies: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          crop_types: string[];
          coverage_type: string;
          base_premium_rate: number;
          max_coverage_amount: number;
          min_coverage_amount: number;
          duration_months: number;
          features: string[];
          terms_conditions: string | null;
          is_active: boolean;
          is_popular: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          description?: string | null;
          crop_types: string[];
          coverage_type: string;
          base_premium_rate: number;
          max_coverage_amount: number;
          min_coverage_amount: number;
          duration_months: number;
          features: string[];
          terms_conditions?: string | null;
          is_active?: boolean;
          is_popular?: boolean;
        };
        Update: {
          name?: string;
          description?: string | null;
          crop_types?: string[];
          coverage_type?: string;
          base_premium_rate?: number;
          max_coverage_amount?: number;
          min_coverage_amount?: number;
          duration_months?: number;
          features?: string[];
          terms_conditions?: string | null;
          is_active?: boolean;
          is_popular?: boolean;
        };
      };
      user_policies: {
        Row: {
          id: string;
          user_id: string;
          policy_id: string;
          farm_boundary_id: string;
          policy_number: string;
          coverage_amount: number;
          premium_amount: number;
          start_date: string;
          end_date: string;
          status: 'active' | 'expired' | 'cancelled' | 'claimed';
          payment_status: 'pending' | 'paid' | 'overdue' | 'failed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          policy_id: string;
          farm_boundary_id: string;
          policy_number?: string;
          coverage_amount: number;
          premium_amount: number;
          start_date: string;
          end_date: string;
          status?: 'active' | 'expired' | 'cancelled' | 'claimed';
          payment_status?: 'pending' | 'paid' | 'overdue' | 'failed';
        };
        Update: {
          coverage_amount?: number;
          premium_amount?: number;
          start_date?: string;
          end_date?: string;
          status?: 'active' | 'expired' | 'cancelled' | 'claimed';
          payment_status?: 'pending' | 'paid' | 'overdue' | 'failed';
        };
      };
      claims: {
        Row: {
          id: string;
          user_id: string;
          policy_id: string;
          claim_number: string;
          claim_type: 'drought' | 'flood' | 'pest' | 'disease' | 'hail' | 'fire' | 'other';
          crop_affected: string;
          farm_plot: string;
          incident_date: string;
          estimated_loss: number | null;
          claimed_amount: number | null;
          approved_amount: number | null;
          damage_description: string;
          status: 'submitted' | 'under_review' | 'investigating' | 'approved' | 'rejected' | 'paid';
          rejection_reason: string | null;
          submitted_at: string;
          reviewed_at: string | null;
          approved_at: string | null;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          policy_id: string;
          claim_number?: string;
          claim_type: 'drought' | 'flood' | 'pest' | 'disease' | 'hail' | 'fire' | 'other';
          crop_affected: string;
          farm_plot: string;
          incident_date: string;
          estimated_loss?: number | null;
          claimed_amount?: number | null;
          damage_description: string;
          status?: 'submitted' | 'under_review' | 'investigating' | 'approved' | 'rejected' | 'paid';
        };
        Update: {
          claim_type?: 'drought' | 'flood' | 'pest' | 'disease' | 'hail' | 'fire' | 'other';
          crop_affected?: string;
          farm_plot?: string;
          incident_date?: string;
          estimated_loss?: number | null;
          claimed_amount?: number | null;
          approved_amount?: number | null;
          damage_description?: string;
          status?: 'submitted' | 'under_review' | 'investigating' | 'approved' | 'rejected' | 'paid';
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          approved_at?: string | null;
          paid_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: 'weather_alert' | 'claim_update' | 'payment_due' | 'policy_expiry' | 'general';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          is_read: boolean;
          action_url: string | null;
          metadata: any | null;
          created_at: string;
          expires_at: string | null;
        };
        Insert: {
          user_id: string;
          title: string;
          message: string;
          type: 'weather_alert' | 'claim_update' | 'payment_due' | 'policy_expiry' | 'general';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          is_read?: boolean;
          action_url?: string | null;
          metadata?: any | null;
          expires_at?: string | null;
        };
        Update: {
          title?: string;
          message?: string;
          type?: 'weather_alert' | 'claim_update' | 'payment_due' | 'policy_expiry' | 'general';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          is_read?: boolean;
          action_url?: string | null;
          metadata?: any | null;
          expires_at?: string | null;
        };
      };
    };
    Functions: {
      calculate_premium: {
        Args: {
          policy_id: string;
          area_hectares: number;
          location_coordinates?: any;
        };
        Returns: number;
      };
      check_policy_eligibility: {
        Args: {
          user_id: string;
          policy_id: string;
          farm_boundary_id: string;
        };
        Returns: {
          eligible: boolean;
          reasons: string[];
        };
      };
      create_notification: {
        Args: {
          user_id: string;
          title: string;
          message: string;
          notification_type?: string;
          priority?: string;
          action_url?: string;
          metadata?: any;
          expires_at?: string;
        };
        Returns: string;
      };
    };
  };
}
