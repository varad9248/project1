import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type Claim = Database['public']['Tables']['claims']['Row'];
type ClaimInsert = Database['public']['Tables']['claims']['Insert'];
type ClaimUpdate = Database['public']['Tables']['claims']['Update'];
type UserPolicy = Database['public']['Tables']['user_policies']['Row'];
type InsurancePolicy = Database['public']['Tables']['insurance_policies']['Row'];

export class ClaimService {
  
  // Get user's claims with policy details
  static async getUserClaims(userId: string): Promise<(Claim & {
    user_policy: UserPolicy & {
      insurance_policy: InsurancePolicy;
    };
  })[]> {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select(`
          *,
          user_policy:user_policies(
            *,
            insurance_policy:insurance_policies(*)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user claims:', error);
      throw error;
    }
  }

  // Submit a new claim
  static async submitClaim(claimData: {
    userId: string;
    policyId: string;
    claimType: 'drought' | 'flood' | 'pest' | 'disease' | 'hail' | 'fire' | 'other';
    cropAffected: string;
    farmPlot: string;
    incidentDate: string;
    estimatedLoss?: number;
    damageDescription: string;
  }): Promise<Claim> {
    try {
      const { data, error } = await supabase
        .from('claims')
        .insert({
          user_id: claimData.userId,
          policy_id: claimData.policyId,
          claim_type: claimData.claimType,
          crop_affected: claimData.cropAffected,
          farm_plot: claimData.farmPlot,
          incident_date: claimData.incidentDate,
          estimated_loss: claimData.estimatedLoss,
          damage_description: claimData.damageDescription,
          status: 'submitted'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error submitting claim:', error);
      throw error;
    }
  }

  // Update claim status (admin function)
  static async updateClaimStatus(
    claimId: string,
    status: 'submitted' | 'under_review' | 'investigating' | 'approved' | 'rejected' | 'paid',
    approvedAmount?: number,
    rejectionReason?: string
  ): Promise<void> {
    try {
      const updateData: ClaimUpdate = {
        status,
        ...(approvedAmount && { approved_amount: approvedAmount }),
        ...(rejectionReason && { rejection_reason: rejectionReason }),
        ...(status === 'under_review' && { reviewed_at: new Date().toISOString() }),
        ...(status === 'approved' && { approved_at: new Date().toISOString() }),
        ...(status === 'paid' && { paid_at: new Date().toISOString() })
      };

      const { error } = await supabase
        .from('claims')
        .update(updateData)
        .eq('id', claimId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating claim status:', error);
      throw error;
    }
  }

  // Get claim by ID with full details
  static async getClaimById(claimId: string): Promise<(Claim & {
    user_policy: UserPolicy & {
      insurance_policy: InsurancePolicy;
    };
    evidence?: any[];
  }) | null> {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select(`
          *,
          user_policy:user_policies(
            *,
            insurance_policy:insurance_policies(*)
          ),
          evidence:claim_evidence(*)
        `)
        .eq('id', claimId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching claim:', error);
      throw error;
    }
  }

  // Upload claim evidence
  static async uploadEvidence(
    claimId: string,
    files: {
      fileName: string;
      fileUrl: string;
      fileType: 'photo' | 'video' | 'document';
      fileSize?: number;
      description?: string;
      locationCoordinates?: { lat: number; lng: number };
    }[]
  ): Promise<void> {
    try {
      const evidenceData = files.map(file => ({
        claim_id: claimId,
        file_name: file.fileName,
        file_url: file.fileUrl,
        file_type: file.fileType,
        file_size: file.fileSize,
        description: file.description,
        location_coordinates: file.locationCoordinates
      }));

      const { error } = await supabase
        .from('claim_evidence')
        .insert(evidenceData);

      if (error) throw error;
    } catch (error) {
      console.error('Error uploading evidence:', error);
      throw error;
    }
  }

  // Get claim evidence
  static async getClaimEvidence(claimId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('claim_evidence')
        .select('*')
        .eq('claim_id', claimId)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching claim evidence:', error);
      throw error;
    }
  }

  // Get claims statistics
  static async getClaimsStats(userId: string): Promise<{
    approved: number;
    pending: number;
    processing: number;
    totalClaimed: number;
    totalPaid: number;
  }> {
    try {
      const { data: claims, error } = await supabase
        .from('claims')
        .select('status, claimed_amount, approved_amount')
        .eq('user_id', userId);

      if (error) throw error;

      const stats = claims?.reduce(
        (acc, claim) => {
          switch (claim.status) {
            case 'approved':
            case 'paid':
              acc.approved++;
              break;
            case 'submitted':
            case 'under_review':
              acc.pending++;
              break;
            case 'investigating':
              acc.processing++;
              break;
          }
          
          if (claim.claimed_amount) {
            acc.totalClaimed += claim.claimed_amount;
          }
          
          if (claim.approved_amount && claim.status === 'paid') {
            acc.totalPaid += claim.approved_amount;
          }
          
          return acc;
        },
        { approved: 0, pending: 0, processing: 0, totalClaimed: 0, totalPaid: 0 }
      ) || { approved: 0, pending: 0, processing: 0, totalClaimed: 0, totalPaid: 0 };

      return stats;
    } catch (error) {
      console.error('Error fetching claims stats:', error);
      return { approved: 0, pending: 0, processing: 0, totalClaimed: 0, totalPaid: 0 };
    }
  }

  // Get user's policies eligible for claims
  static async getEligiblePolicies(userId: string): Promise<(UserPolicy & {
    insurance_policy: InsurancePolicy;
  })[]> {
    try {
      const { data, error } = await supabase
        .from('user_policies')
        .select(`
          *,
          insurance_policy:insurance_policies(*)
        `)
        .eq('user_id', userId)
        .eq('status', 'active')
        .eq('payment_status', 'paid')
        .gte('end_date', new Date().toISOString().split('T')[0]);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching eligible policies:', error);
      throw error;
    }
  }

  // Delete claim evidence
  static async deleteEvidence(evidenceId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('claim_evidence')
        .delete()
        .eq('id', evidenceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting evidence:', error);
      throw error;
    }
  }

  // Update claim details
  static async updateClaim(
    claimId: string,
    updates: {
      cropAffected?: string;
      farmPlot?: string;
      incidentDate?: string;
      estimatedLoss?: number;
      damageDescription?: string;
      claimedAmount?: number;
    }
  ): Promise<void> {
    try {
      const updateData: ClaimUpdate = {
        ...(updates.cropAffected && { crop_affected: updates.cropAffected }),
        ...(updates.farmPlot && { farm_plot: updates.farmPlot }),
        ...(updates.incidentDate && { incident_date: updates.incidentDate }),
        ...(updates.estimatedLoss !== undefined && { estimated_loss: updates.estimatedLoss }),
        ...(updates.damageDescription && { damage_description: updates.damageDescription }),
        ...(updates.claimedAmount !== undefined && { claimed_amount: updates.claimedAmount })
      };

      const { error } = await supabase
        .from('claims')
        .update(updateData)
        .eq('id', claimId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating claim:', error);
      throw error;
    }
  }
}
