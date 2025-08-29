import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert'];
type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update'];

export class UserService {
  
  // Get user profile
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  // Create user profile (called after signup)
  static async createUserProfile(profileData: UserProfileInsert): Promise<UserProfile> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .insert(profileData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  // Update user profile
  static async updateUserProfile(
    userId: string, 
    updates: UserProfileUpdate
  ): Promise<UserProfile> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Upload profile image
  static async uploadProfileImage(
    userId: string, 
    imageUri: string, 
    fileName: string
  ): Promise<string> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();
      
      const filePath = `${userId}/${fileName}`;
      
      const { data, error } = await supabase.storage
        .from('profile-images')
        .upload(filePath, arrayBuffer, {
          contentType: blob.type,
          upsert: true
        });

      if (error) throw error;

      // Get public URL
      const { data: publicData } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      // Update profile with image URL
      await this.updateUserProfile(userId, {
        profile_image_url: publicData.publicUrl
      });

      return publicData.publicUrl;
    } catch (error) {
      console.error('Error uploading profile image:', error);
      throw error;
    }
  }

  // Delete profile image
  static async deleteProfileImage(userId: string): Promise<void> {
    try {
      // Get current profile to find image path
      const profile = await this.getUserProfile(userId);
      if (!profile?.profile_image_url) return;

      // Extract file path from URL
      const url = new URL(profile.profile_image_url);
      const filePath = url.pathname.split('/profile-images/')[1];

      if (filePath) {
        const { error } = await supabase.storage
          .from('profile-images')
          .remove([filePath]);

        if (error) throw error;
      }

      // Update profile to remove image URL
      await this.updateUserProfile(userId, {
        profile_image_url: null
      });
    } catch (error) {
      console.error('Error deleting profile image:', error);
      throw error;
    }
  }

  // Verify user profile (admin function)
  static async verifyUserProfile(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_verified: true })
        .eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error verifying user profile:', error);
      throw error;
    }
  }

  // Check if profile is complete
  static isProfileComplete(profile: UserProfile): {
    isComplete: boolean;
    missingFields: string[];
  } {
    const requiredFields = [
      'full_name',
      'phone_number',
      'date_of_birth',
      'address',
      'state',
      'district',
      'pincode'
    ];

    const missingFields = requiredFields.filter(field => {
      const value = profile[field as keyof UserProfile];
      return !value || value === '';
    });

    return {
      isComplete: missingFields.length === 0,
      missingFields
    };
  }

  // Generate farmer ID
  static generateFarmerID(state: string, district: string): string {
    const stateCode = state.substring(0, 2).toUpperCase();
    const districtCode = district.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    
    return `${stateCode}${districtCode}${timestamp}${random}`;
  }

  // Update farmer ID
  static async updateFarmerID(userId: string): Promise<string> {
    try {
      const profile = await this.getUserProfile(userId);
      if (!profile) throw new Error('Profile not found');

      if (profile.farmer_id) {
        return profile.farmer_id;
      }

      const farmerID = this.generateFarmerID(
        profile.state || 'XX',
        profile.district || 'XXX'
      );

      await this.updateUserProfile(userId, { farmer_id: farmerID });
      return farmerID;
    } catch (error) {
      console.error('Error updating farmer ID:', error);
      throw error;
    }
  }

  // Get user's complete profile with stats
  static async getUserProfileWithStats(userId: string): Promise<{
    profile: UserProfile;
    stats: {
      totalPolicies: number;
      activePolicies: number;
      totalClaims: number;
      approvedClaims: number;
      totalFarms: number;
      totalArea: number;
    };
  } | null> {
    try {
      const profile = await this.getUserProfile(userId);
      if (!profile) return null;

      // Get policy stats
      const { data: policies } = await supabase
        .from('user_policies')
        .select('status')
        .eq('user_id', userId);

      // Get claim stats  
      const { data: claims } = await supabase
        .from('claims')
        .select('status')
        .eq('user_id', userId);

      // Get farm stats
      const { data: farms } = await supabase
        .from('farm_boundaries')
        .select('area_hectares')
        .eq('user_id', userId);

      const totalPolicies = policies?.length || 0;
      const activePolicies = policies?.filter(p => p.status === 'active').length || 0;
      const totalClaims = claims?.length || 0;
      const approvedClaims = claims?.filter(c => 
        c.status === 'approved' || c.status === 'paid'
      ).length || 0;
      const totalFarms = farms?.length || 0;
      const totalArea = farms?.reduce((sum, farm) => sum + farm.area_hectares, 0) || 0;

      return {
        profile,
        stats: {
          totalPolicies,
          activePolicies,
          totalClaims,
          approvedClaims,
          totalFarms,
          totalArea: Math.round(totalArea * 100) / 100
        }
      };
    } catch (error) {
      console.error('Error fetching user profile with stats:', error);
      return null;
    }
  }

  // Search users (admin function)
  static async searchUsers(
    query: string,
    limit: number = 50
  ): Promise<UserProfile[]> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .or(`full_name.ilike.%${query}%, farmer_id.ilike.%${query}%, phone_number.ilike.%${query}%`)
        .limit(limit)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  // Get users by verification status (admin function)
  static async getUsersByVerificationStatus(
    isVerified: boolean,
    limit: number = 50
  ): Promise<UserProfile[]> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('is_verified', isVerified)
        .limit(limit)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching users by verification status:', error);
      throw error;
    }
  }

  // Delete user profile (admin function)
  static async deleteUserProfile(userId: string): Promise<void> {
    try {
      // This will cascade delete related data due to foreign key constraints
      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting user profile:', error);
      throw error;
    }
  }
}
