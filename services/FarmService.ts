import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type FarmBoundary = Database['public']['Tables']['farm_boundaries']['Row'];
type FarmBoundaryInsert = Database['public']['Tables']['farm_boundaries']['Insert'];
type FarmBoundaryUpdate = Database['public']['Tables']['farm_boundaries']['Update'];

export interface FarmCoordinate {
  latitude: number;
  longitude: number;
}

export class FarmService {
  
  // Get user's farm boundaries
  static async getUserFarmBoundaries(userId: string): Promise<FarmBoundary[]> {
    try {
      const { data, error } = await supabase
        .from('farm_boundaries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching farm boundaries:', error);
      throw error;
    }
  }

  // Create new farm boundary
  static async createFarmBoundary(farmData: {
    userId: string;
    name: string;
    coordinates: FarmCoordinate[];
    areaHectares: number;
    cropType?: string;
    soilType?: string;
    irrigationType?: string;
    surveyNumber?: string;
    revenueVillage?: string;
  }): Promise<FarmBoundary> {
    try {
      const { data, error } = await supabase
        .from('farm_boundaries')
        .insert({
          user_id: farmData.userId,
          name: farmData.name,
          coordinates: farmData.coordinates,
          area_hectares: farmData.areaHectares,
          crop_type: farmData.cropType,
          soil_type: farmData.soilType,
          irrigation_type: farmData.irrigationType,
          survey_number: farmData.surveyNumber,
          revenue_village: farmData.revenueVillage
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating farm boundary:', error);
      throw error;
    }
  }

  // Update farm boundary
  static async updateFarmBoundary(
    farmId: string,
    updates: {
      name?: string;
      coordinates?: FarmCoordinate[];
      areaHectares?: number;
      cropType?: string;
      soilType?: string;
      irrigationType?: string;
      surveyNumber?: string;
      revenueVillage?: string;
    }
  ): Promise<FarmBoundary> {
    try {
      const updateData: FarmBoundaryUpdate = {
        ...(updates.name && { name: updates.name }),
        ...(updates.coordinates && { coordinates: updates.coordinates }),
        ...(updates.areaHectares && { area_hectares: updates.areaHectares }),
        ...(updates.cropType && { crop_type: updates.cropType }),
        ...(updates.soilType && { soil_type: updates.soilType }),
        ...(updates.irrigationType && { irrigation_type: updates.irrigationType }),
        ...(updates.surveyNumber && { survey_number: updates.surveyNumber }),
        ...(updates.revenueVillage && { revenue_village: updates.revenueVillage })
      };

      const { data, error } = await supabase
        .from('farm_boundaries')
        .update(updateData)
        .eq('id', farmId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating farm boundary:', error);
      throw error;
    }
  }

  // Delete farm boundary
  static async deleteFarmBoundary(farmId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('farm_boundaries')
        .delete()
        .eq('id', farmId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting farm boundary:', error);
      throw error;
    }
  }

  // Get farm boundary by ID
  static async getFarmBoundaryById(farmId: string): Promise<FarmBoundary | null> {
    try {
      const { data, error } = await supabase
        .from('farm_boundaries')
        .select('*')
        .eq('id', farmId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching farm boundary:', error);
      throw error;
    }
  }

  // Calculate polygon area (Shoelace formula)
  static calculatePolygonArea(coordinates: FarmCoordinate[]): number {
    if (coordinates.length < 3) return 0;

    let area = 0;
    const n = coordinates.length;
    
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const xi = coordinates[i].longitude;
      const yi = coordinates[i].latitude;
      const xj = coordinates[j].longitude;
      const yj = coordinates[j].latitude;
      
      area += xi * yj;
      area -= xj * yi;
    }
    
    area = Math.abs(area) / 2;
    
    // Convert from square degrees to hectares (approximate)
    // This is a rough approximation - for accurate results, use geodesic calculations
    const earthRadius = 6371000; // meters
    const degreesToRadians = Math.PI / 180;
    const avgLatitude = coordinates.reduce((sum, coord) => sum + coord.latitude, 0) / n;
    const latRadians = avgLatitude * degreesToRadians;
    
    const metersPerDegreeLat = earthRadius * degreesToRadians;
    const metersPerDegreeLng = earthRadius * Math.cos(latRadians) * degreesToRadians;
    
    const areaInSquareMeters = area * metersPerDegreeLat * metersPerDegreeLng;
    const areaInHectares = areaInSquareMeters / 10000; // Convert to hectares
    
    return Math.round(areaInHectares * 100) / 100; // Round to 2 decimal places
  }

  // Get farm statistics
  static async getFarmStats(userId: string): Promise<{
    totalFarms: number;
    totalArea: number;
    cropTypes: { [key: string]: number };
    avgFarmSize: number;
  }> {
    try {
      const { data: farms, error } = await supabase
        .from('farm_boundaries')
        .select('area_hectares, crop_type')
        .eq('user_id', userId);

      if (error) throw error;

      const totalFarms = farms?.length || 0;
      const totalArea = farms?.reduce((sum, farm) => sum + farm.area_hectares, 0) || 0;
      const avgFarmSize = totalFarms > 0 ? totalArea / totalFarms : 0;
      
      const cropTypes = farms?.reduce((acc, farm) => {
        if (farm.crop_type) {
          acc[farm.crop_type] = (acc[farm.crop_type] || 0) + 1;
        }
        return acc;
      }, {} as { [key: string]: number }) || {};

      return {
        totalFarms,
        totalArea: Math.round(totalArea * 100) / 100,
        cropTypes,
        avgFarmSize: Math.round(avgFarmSize * 100) / 100
      };
    } catch (error) {
      console.error('Error fetching farm stats:', error);
      return {
        totalFarms: 0,
        totalArea: 0,
        cropTypes: {},
        avgFarmSize: 0
      };
    }
  }

  // Get farms by crop type
  static async getFarmsByCropType(userId: string, cropType: string): Promise<FarmBoundary[]> {
    try {
      const { data, error } = await supabase
        .from('farm_boundaries')
        .select('*')
        .eq('user_id', userId)
        .eq('crop_type', cropType)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching farms by crop type:', error);
      throw error;
    }
  }

  // Validate farm boundary coordinates
  static validateBoundaryCoordinates(coordinates: FarmCoordinate[]): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (coordinates.length < 3) {
      errors.push('Minimum 3 points required to create a boundary');
    }

    if (coordinates.length > 100) {
      errors.push('Maximum 100 points allowed for a boundary');
    }

    // Check for valid latitude/longitude ranges
    coordinates.forEach((coord, index) => {
      if (coord.latitude < -90 || coord.latitude > 90) {
        errors.push(`Invalid latitude at point ${index + 1}`);
      }
      if (coord.longitude < -180 || coord.longitude > 180) {
        errors.push(`Invalid longitude at point ${index + 1}`);
      }
    });

    // Check for self-intersecting polygons (basic check)
    if (coordinates.length >= 4) {
      const area = this.calculatePolygonArea(coordinates);
      if (area <= 0) {
        errors.push('Invalid polygon: self-intersecting or zero area');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get center point of farm boundary
  static getFarmCenter(coordinates: FarmCoordinate[]): FarmCoordinate {
    if (coordinates.length === 0) {
      return { latitude: 0, longitude: 0 };
    }

    const centerLat = coordinates.reduce((sum, coord) => sum + coord.latitude, 0) / coordinates.length;
    const centerLng = coordinates.reduce((sum, coord) => sum + coord.longitude, 0) / coordinates.length;

    return {
      latitude: centerLat,
      longitude: centerLng
    };
  }
}
