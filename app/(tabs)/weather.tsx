import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { WeatherService, type WeatherData, type WeatherForecast, type WeatherAlert, type RiskAssessment } from '@/services/WeatherService';
import { FarmService } from '@/services';
import { NotificationService } from '@/services';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { ForecastCard } from '@/components/weather/ForecastCard';
import { RiskAssessmentCard } from '@/components/weather/RiskAssessmentCard';
import { WeatherAlerts } from '@/components/weather/WeatherAlerts';
import { LocationService } from '@/services/LocationService';
import { MapPin, RefreshCw, Settings } from 'lucide-react-native';

export default function WeatherScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<any>(null);
  const [userFarms, setUserFarms] = useState<any[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const loadWeatherData = async (coordinates?: { latitude: number; longitude: number }) => {
    try {
      let coords = coordinates;
      
      if (!coords) {
        // Try to get current location
        try {
          const location = await LocationService.getCurrentLocation();
          coords = { latitude: location.latitude, longitude: location.longitude };
          setCurrentLocation(coords);
        } catch (error) {
          console.error('Error getting location:', error);
          // Use default coordinates (Mumbai) if location access fails
          coords = { latitude: 19.0760, longitude: 72.8777 };
        }
      }

      if (!coords) return;

      // Load current weather
      const weather = await WeatherService.getCurrentWeather(coords);
      setCurrentWeather(weather);

      // Load forecast
      const forecastData = await WeatherService.getWeatherForecast(coords);
      setForecast(forecastData);

      // Load weather alerts
      const alertsData = await WeatherService.getWeatherAlerts(coords);
      setAlerts(alertsData);

      // If user has selected a farm, get risk assessment
      if (selectedFarm && user?.id) {
        const assessment = await WeatherService.assessCropRisk(
          coords,
          selectedFarm.crop_type || 'Rice',
          selectedFarm.area_hectares
        );
        setRiskAssessment(assessment);

        // Create weather alerts notification if high risk
        if (assessment.overall_risk > 60) {
          await NotificationService.createWeatherAlert(
            user.id,
            'High Risk Conditions',
            'Farm Location',
            assessment.risk_level as 'low' | 'medium' | 'high' | 'severe'
          );
        }
      }
    } catch (error) {
      console.error('Error loading weather data:', error);
      Alert.alert('Error', 'Failed to load weather data. Please check your internet connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadUserFarms = async () => {
    if (!user?.id) return;

    try {
      const farms = await FarmService.getUserFarmBoundaries(user.id);
      setUserFarms(farms);
      
      // Auto-select first farm if available
      if (farms.length > 0 && !selectedFarm) {
        setSelectedFarm(farms[0]);
        
        // Load weather for farm location
        const farmCenter = FarmService.getFarmCenter(farms[0].coordinates);
        await loadWeatherData(farmCenter);
      }
    } catch (error) {
      console.error('Error loading user farms:', error);
    }
  };

  useEffect(() => {
    loadUserFarms();
  }, [user?.id]);

  useEffect(() => {
    if (!selectedFarm) {
      loadWeatherData(); // Load weather for current location
    }
  }, [selectedFarm]);

  const onRefresh = async () => {
    setRefreshing(true);
    
    if (selectedFarm) {
      const farmCenter = FarmService.getFarmCenter(selectedFarm.coordinates);
      await loadWeatherData(farmCenter);
    } else {
      await loadWeatherData();
    }
  };

  const handleFarmSelection = async (farm: any) => {
    setSelectedFarm(farm);
    setLoading(true);
    
    const farmCenter = FarmService.getFarmCenter(farm.coordinates);
    await loadWeatherData(farmCenter);
  };

  const getCurrentLocationWeather = async () => {
    setSelectedFarm(null);
    setLoading(true);
    await loadWeatherData();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weather & Risk Assessment</Text>
        <TouchableOpacity onPress={getCurrentLocationWeather} style={styles.locationButton}>
          <MapPin size={20} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {/* Farm Selector */}
      {userFarms.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.farmSelector}>
          <TouchableOpacity
            style={[styles.farmOption, !selectedFarm && styles.farmOptionSelected]}
            onPress={getCurrentLocationWeather}
          >
            <Text style={[styles.farmOptionText, !selectedFarm && styles.farmOptionTextSelected]}>
              Current Location
            </Text>
          </TouchableOpacity>
          
          {userFarms.map((farm) => (
            <TouchableOpacity
              key={farm.id}
              style={[styles.farmOption, selectedFarm?.id === farm.id && styles.farmOptionSelected]}
              onPress={() => handleFarmSelection(farm)}
            >
              <Text style={[styles.farmOptionText, selectedFarm?.id === farm.id && styles.farmOptionTextSelected]}>
                {farm.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <RefreshCw size={32} color="#4CAF50" />
            <Text style={styles.loadingText}>Loading weather data...</Text>
          </View>
        ) : (
          <>
            {/* Weather Alerts */}
            <WeatherAlerts alerts={alerts} />

            {/* Current Weather */}
            {currentWeather && (
              <WeatherCard
                temperature={currentWeather.temperature_max}
                condition={currentWeather.weather_condition}
                humidity={currentWeather.humidity}
                windSpeed={currentWeather.wind_speed}
                rainfall={currentWeather.rainfall}
                riskLevel={currentWeather.risk_score >= 75 ? 'severe' : 
                          currentWeather.risk_score >= 50 ? 'high' : 
                          currentWeather.risk_score >= 25 ? 'medium' : 'low'}
                location={selectedFarm ? selectedFarm.name : (currentWeather.location_name || 'Current Location')}
              />
            )}

            {/* Forecast */}
            {forecast.length > 0 && (
              <ForecastCard forecasts={forecast} />
            )}

            {/* Risk Assessment */}
            {riskAssessment && selectedFarm && (
              <RiskAssessmentCard assessment={riskAssessment} />
            )}

            {/* Farm Selection Prompt */}
            {!selectedFarm && userFarms.length > 0 && (
              <View style={styles.farmPrompt}>
                <Text style={styles.farmPromptTitle}>Get Crop-Specific Risk Assessment</Text>
                <Text style={styles.farmPromptText}>
                  Select a farm above to see detailed risk analysis for your specific crops and location.
                </Text>
              </View>
            )}

            {/* No Farms Message */}
            {userFarms.length === 0 && (
              <View style={styles.noFarmsMessage}>
                <Text style={styles.noFarmsTitle}>Add Your Farm for Better Insights</Text>
                <Text style={styles.noFarmsText}>
                  Map your farm boundaries to get crop-specific weather analysis and risk assessments.
                </Text>
                <TouchableOpacity style={styles.mapFarmButton}>
                  <MapPin size={16} color="#FFF" />
                  <Text style={styles.mapFarmButtonText}>Map Your Farm</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  locationButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F0F8F0',
  },
  farmSelector: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  farmOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  farmOptionSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  farmOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  farmOptionTextSelected: {
    color: '#FFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  farmPrompt: {
    backgroundColor: '#E8F5E8',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  farmPromptTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  farmPromptText: {
    fontSize: 14,
    color: '#388E3C',
    lineHeight: 20,
  },
  noFarmsMessage: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  noFarmsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  noFarmsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  mapFarmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  mapFarmButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
