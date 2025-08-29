import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';
import { WeatherService } from './WeatherService';

type InsurancePolicy = Database['public']['Tables']['insurance_policies']['Row'];
type UserPolicy = Database['public']['Tables']['user_policies']['Row'];
type FarmBoundary = Database['public']['Tables']['farm_boundaries']['Row'];

export class PolicyService {
  
  // Get all active insurance policies
  static async getAvailablePolicies(): Promise<InsurancePolicy[]> {
    try {
      const { data, error } = await supabase
        .from('insurance_policies')
        .select('*')
        .eq('is_active', true)
        .order('is_popular', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching policies:', error);
      throw error;
    }
  }

  // Get user's purchased policies
  static async getUserPolicies(userId: string): Promise<(UserPolicy & { 
    insurance_policy: InsurancePolicy;
    farm_boundary: FarmBoundary;
  })[]> {
    try {
      const { data, error } = await supabase
        .from('user_policies')
        .select(`
          *,
          insurance_policy:insurance_policies(*),
          farm_boundary:farm_boundaries(*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user policies:', error);
      throw error;
    }
  }

  // Calculate premium for a policy with weather-based risk assessment
  static async calculatePremium(
    policyId: string, 
    areaHectares: number, 
    locationCoordinates?: { lat: number; lng: number },
    cropType?: string
  ): Promise<{ 
    basePremium: number; 
    weatherAdjustedPremium: number; 
    riskMultiplier: number; 
    riskLevel: string 
  }> {
    try {
      // Get base premium from database function
      const { data: basePremium, error } = await supabase.rpc('calculate_premium', {
        policy_id: policyId,
        area_hectares: areaHectares,
        location_coordinates: locationCoordinates
      });

      if (error) throw error;

      let weatherAdjustedPremium = basePremium || 0;
      let riskMultiplier = 1.0;
      let riskLevel = 'medium';

      // If location is provided, get weather-based risk assessment
      if (locationCoordinates && cropType) {
        try {
          const riskAssessment = await WeatherService.assessCropRisk(
            { latitude: locationCoordinates.lat, longitude: locationCoordinates.lng },
            cropType,
            areaHectares
          );

          riskMultiplier = riskAssessment.insurance_multiplier;
          riskLevel = riskAssessment.risk_level;
          weatherAdjustedPremium = basePremium * riskMultiplier;
        } catch (weatherError) {
          console.warn('Weather service unavailable, using base premium:', weatherError);
        }
      }

      return {
        basePremium: Math.round(basePremium * 100) / 100,
        weatherAdjustedPremium: Math.round(weatherAdjustedPremium * 100) / 100,
        riskMultiplier: Math.round(riskMultiplier * 100) / 100,
        riskLevel
      };
    } catch (error) {
      console.error('Error calculating premium:', error);
      throw error;
    }
  }

  // Check policy eligibility
  static async checkPolicyEligibility(
    userId: string,
    policyId: string,
    farmBoundaryId: string
  ): Promise<{ eligible: boolean; reasons: string[] }> {
    try {
      const { data, error } = await supabase.rpc('check_policy_eligibility', {
        user_id: userId,
        policy_id: policyId,
        farm_boundary_id: farmBoundaryId
      });

      if (error) throw error;
      return data || { eligible: false, reasons: ['Unknown error'] };
    } catch (error) {
      console.error('Error checking eligibility:', error);
      throw error;
    }
  }

  // Purchase a policy
  static async purchasePolicy(policyData: {
    userId: string;
    policyId: string;
    farmBoundaryId: string;
    coverageAmount: number;
    premiumAmount: number;
    startDate: string;
    endDate: string;
  }): Promise<UserPolicy> {
    try {
      const { data, error } = await supabase
        .from('user_policies')
        .insert({
          user_id: policyData.userId,
          policy_id: policyData.policyId,
          farm_boundary_id: policyData.farmBoundaryId,
          coverage_amount: policyData.coverageAmount,
          premium_amount: policyData.premiumAmount,
          start_date: policyData.startDate,
          end_date: policyData.endDate,
          status: 'active',
          payment_status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error purchasing policy:', error);
      throw error;
    }
  }

  // Update policy payment status
  static async updatePolicyPaymentStatus(
    policyId: string, 
    paymentStatus: 'pending' | 'paid' | 'overdue' | 'failed'
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_policies')
        .update({ payment_status: paymentStatus })
        .eq('id', policyId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  }

  // Get policy details by ID
  static async getPolicyById(policyId: string): Promise<InsurancePolicy | null> {
    try {
      const { data, error } = await supabase
        .from('insurance_policies')
        .select('*')
        .eq('id', policyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching policy:', error);
      throw error;
    }
  }

  // Get user policy with full details
  static async getUserPolicyById(userPolicyId: string): Promise<(UserPolicy & { 
    insurance_policy: InsurancePolicy;
    farm_boundary: FarmBoundary;
  }) | null> {
    try {
      const { data, error } = await supabase
        .from('user_policies')
        .select(`
          *,
          insurance_policy:insurance_policies(*),
          farm_boundary:farm_boundaries(*)
        `)
        .eq('id', userPolicyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user policy:', error);
      throw error;
    }
  }

  // Cancel a policy
  static async cancelPolicy(userPolicyId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_policies')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', userPolicyId);

      if (error) throw error;
    } catch (error) {
      console.error('Error cancelling policy:', error);
      throw error;
    }
  }

  // Get dashboard statistics
  static async getDashboardStats(userId: string): Promise<{
    activePolicies: number;
    totalCoverage: number;
    pendingClaims: number;
    upcomingPayments: number;
  }> {
    try {
      // Get active policies count and total coverage
      const { data: policies, error: policiesError } = await supabase
        .from('user_policies')
        .select('coverage_amount')
        .eq('user_id', userId)
        .eq('status', 'active');

      if (policiesError) throw policiesError;

      // Get pending claims count
      const { data: claims, error: claimsError } = await supabase
        .from('claims')
        .select('id')
        .eq('user_id', userId)
        .in('status', ['submitted', 'under_review', 'investigating']);

      if (claimsError) throw claimsError;

      // Get upcoming payments (policies with pending payments)
      const { data: payments, error: paymentsError } = await supabase
        .from('user_policies')
        .select('id')
        .eq('user_id', userId)
        .eq('payment_status', 'pending')
        .eq('status', 'active');

      if (paymentsError) throw paymentsError;

      const totalCoverage = policies?.reduce((sum, policy) => sum + policy.coverage_amount, 0) || 0;

      return {
        activePolicies: policies?.length || 0,
        totalCoverage,
        pendingClaims: claims?.length || 0,
        upcomingPayments: payments?.length || 0
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return {
        activePolicies: 0,
        totalCoverage: 0,
        pendingClaims: 0,
        upcomingPayments: 0
      };
    }
  }
}
