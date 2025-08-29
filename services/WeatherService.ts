import { supabase } from '@/lib/supabase';
import { FarmCoordinate } from './FarmService';

export interface WeatherData {
  id?: string;
  location_coordinates: { lat: number; lng: number };
  location_name?: string;
  date: string;
  temperature_max: number;
  temperature_min: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  weather_condition: string;
  risk_score: number;
  data_source: string;
  created_at?: string;
}

export interface WeatherForecast {
  date: string;
  temperature_max: number;
  temperature_min: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  weather_condition: string;
  description: string;
  icon: string;
  risk_level: 'low' | 'medium' | 'high' | 'severe';
}

export interface WeatherAlert {
  type: 'drought' | 'flood' | 'storm' | 'hail' | 'frost' | 'heat_wave';
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  affected_areas: string[];
}

export interface RiskAssessment {
  overall_risk: number; // 0-100
  risk_level: 'low' | 'medium' | 'high' | 'severe';
  risk_factors: {
    drought_risk: number;
    flood_risk: number;
    temperature_stress: number;
    wind_damage: number;
    humidity_diseases: number;
  };
  recommendations: string[];
  insurance_multiplier: number; // Premium adjustment factor
}

export class WeatherService {
  private static readonly API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
  private static readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';
  private static readonly ONE_CALL_URL = 'https://api.openweathermap.org/data/3.0/onecall';

  // Get current weather data
  static async getCurrentWeather(coordinates: FarmCoordinate): Promise<WeatherData | null> {
    try {
      if (!this.API_KEY) {
        console.error('OpenWeather API key not configured');
        return null;
      }

      const response = await fetch(
        `${this.BASE_URL}/weather?lat=${coordinates.latitude}&lon=${coordinates.longitude}&appid=${this.API_KEY}&units=metric`
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();

      const weatherData: WeatherData = {
        location_coordinates: { lat: coordinates.latitude, lng: coordinates.longitude },
        location_name: data.name,
        date: new Date().toISOString().split('T')[0],
        temperature_max: data.main.temp_max,
        temperature_min: data.main.temp_min,
        humidity: data.main.humidity,
        rainfall: data.rain?.['1h'] || 0,
        wind_speed: data.wind.speed,
        weather_condition: data.weather[0].main,
        risk_score: this.calculateRiskScore(data),
        data_source: 'openweather'
      };

      // Cache weather data in database
      await this.cacheWeatherData(weatherData);

      return weatherData;
    } catch (error) {
      console.error('Error fetching current weather:', error);
      return null;
    }
  }

  // Get weather forecast (5 days)
  static async getWeatherForecast(coordinates: FarmCoordinate): Promise<WeatherForecast[]> {
    try {
      if (!this.API_KEY) {
        console.error('OpenWeather API key not configured');
        return [];
      }

      const response = await fetch(
        `${this.BASE_URL}/forecast?lat=${coordinates.latitude}&lon=${coordinates.longitude}&appid=${this.API_KEY}&units=metric`
      );

      if (!response.ok) {
        throw new Error(`Forecast API error: ${response.status}`);
      }

      const data = await response.json();

      // Group by date and get daily forecast
      const dailyForecasts: { [key: string]: any[] } = {};
      
      data.list.forEach((item: any) => {
        const date = item.dt_txt.split(' ')[0];
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = [];
        }
        dailyForecasts[date].push(item);
      });

      const forecasts: WeatherForecast[] = Object.entries(dailyForecasts).map(([date, items]) => {
        const temps = items.map(item => item.main.temp);
        const rainfall = items.reduce((sum, item) => sum + (item.rain?.['3h'] || 0), 0);
        const humidity = items.reduce((sum, item) => sum + item.main.humidity, 0) / items.length;
        const windSpeed = items.reduce((sum, item) => sum + item.wind.speed, 0) / items.length;
        
        // Use midday forecast for general conditions
        const middayForecast = items.find(item => item.dt_txt.includes('12:00:00')) || items[0];

        const forecast: WeatherForecast = {
          date,
          temperature_max: Math.max(...temps),
          temperature_min: Math.min(...temps),
          humidity: Math.round(humidity),
          rainfall: Math.round(rainfall * 10) / 10,
          wind_speed: Math.round(windSpeed * 10) / 10,
          weather_condition: middayForecast.weather[0].main,
          description: middayForecast.weather[0].description,
          icon: middayForecast.weather[0].icon,
          risk_level: this.assessDailyRisk({
            temperature_max: Math.max(...temps),
            temperature_min: Math.min(...temps),
            humidity: Math.round(humidity),
            rainfall: Math.round(rainfall * 10) / 10,
            wind_speed: Math.round(windSpeed * 10) / 10
          })
        };

        return forecast;
      });

      return forecasts.slice(0, 5); // Return 5-day forecast
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
      return [];
    }
  }

  // Get weather alerts
  static async getWeatherAlerts(coordinates: FarmCoordinate): Promise<WeatherAlert[]> {
    try {
      if (!this.API_KEY) {
        console.error('OpenWeather API key not configured');
        return [];
      }

      const response = await fetch(
        `${this.ONE_CALL_URL}?lat=${coordinates.latitude}&lon=${coordinates.longitude}&appid=${this.API_KEY}&exclude=minutely,hourly`
      );

      if (!response.ok) {
        throw new Error(`One Call API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.alerts) {
        return [];
      }

      return data.alerts.map((alert: any) => ({
        type: this.categorizeAlertType(alert.event),
        severity: this.mapSeverity(alert.tags),
        title: alert.event,
        description: alert.description,
        start_time: new Date(alert.start * 1000).toISOString(),
        end_time: new Date(alert.end * 1000).toISOString(),
        affected_areas: [alert.sender_name]
      }));
    } catch (error) {
      console.error('Error fetching weather alerts:', error);
      return [];
    }
  }

  // Comprehensive risk assessment for insurance
  static async assessCropRisk(
    coordinates: FarmCoordinate,
    cropType: string,
    farmArea: number
  ): Promise<RiskAssessment> {
    try {
      // Get current weather and forecast
      const currentWeather = await this.getCurrentWeather(coordinates);
      const forecast = await this.getWeatherForecast(coordinates);
      const alerts = await this.getWeatherAlerts(coordinates);

      // Get historical weather data from database
      const historicalData = await this.getHistoricalWeatherData(coordinates, 365);

      if (!currentWeather) {
        return this.getDefaultRiskAssessment();
      }

      const riskFactors = {
        drought_risk: this.assessDroughtRisk(currentWeather, forecast, historicalData),
        flood_risk: this.assessFloodRisk(currentWeather, forecast, alerts),
        temperature_stress: this.assessTemperatureStress(currentWeather, forecast, cropType),
        wind_damage: this.assessWindDamage(currentWeather, forecast),
        humidity_diseases: this.assessHumidityDiseaseRisk(currentWeather, forecast, cropType)
      };

      const overall_risk = this.calculateOverallRisk(riskFactors, alerts);
      const risk_level = this.getRiskLevel(overall_risk);
      const recommendations = this.generateRecommendations(riskFactors, cropType, alerts);
      const insurance_multiplier = this.calculateInsuranceMultiplier(overall_risk, farmArea);

      return {
        overall_risk,
        risk_level,
        risk_factors: riskFactors,
        recommendations,
        insurance_multiplier
      };
    } catch (error) {
      console.error('Error assessing crop risk:', error);
      return this.getDefaultRiskAssessment();
    }
  }

  // Cache weather data in database
  private static async cacheWeatherData(weatherData: WeatherData): Promise<void> {
    try {
      const { error } = await supabase
        .from('weather_data')
        .upsert({
          location_coordinates: weatherData.location_coordinates,
          location_name: weatherData.location_name,
          date: weatherData.date,
          temperature_max: weatherData.temperature_max,
          temperature_min: weatherData.temperature_min,
          humidity: weatherData.humidity,
          rainfall: weatherData.rainfall,
          wind_speed: weatherData.wind_speed,
          weather_condition: weatherData.weather_condition,
          risk_score: weatherData.risk_score,
          data_source: weatherData.data_source
        }, {
          onConflict: 'location_coordinates,date'
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error caching weather data:', error);
    }
  }

  // Get historical weather data from database
  private static async getHistoricalWeatherData(
    coordinates: FarmCoordinate,
    days: number
  ): Promise<WeatherData[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('weather_data')
        .select('*')
        .eq('location_coordinates', JSON.stringify({ lat: coordinates.latitude, lng: coordinates.longitude }))
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching historical weather data:', error);
      return [];
    }
  }

  // Calculate risk score from weather data
  private static calculateRiskScore(weatherData: any): number {
    let risk = 0;

    // Temperature extremes
    if (weatherData.main.temp_max > 40) risk += 20;
    if (weatherData.main.temp_min < 5) risk += 15;

    // Heavy rainfall
    if (weatherData.rain?.['1h'] > 10) risk += 25;

    // High humidity (disease risk)
    if (weatherData.main.humidity > 85) risk += 10;

    // Strong winds
    if (weatherData.wind.speed > 15) risk += 15;

    // Severe weather conditions
    const severeConditions = ['Thunderstorm', 'Tornado', 'Hurricane'];
    if (severeConditions.includes(weatherData.weather[0].main)) {
      risk += 30;
    }

    return Math.min(risk, 100);
  }

  // Assess daily risk level
  private static assessDailyRisk(weather: Partial<WeatherForecast>): 'low' | 'medium' | 'high' | 'severe' {
    let riskScore = 0;

    if (weather.temperature_max && weather.temperature_max > 38) riskScore += 25;
    if (weather.rainfall && weather.rainfall > 20) riskScore += 30;
    if (weather.wind_speed && weather.wind_speed > 20) riskScore += 20;
    if (weather.humidity && weather.humidity > 90) riskScore += 15;

    if (riskScore >= 60) return 'severe';
    if (riskScore >= 40) return 'high';
    if (riskScore >= 20) return 'medium';
    return 'low';
  }

  // Risk assessment helper methods
  private static assessDroughtRisk(current: WeatherData, forecast: WeatherForecast[], historical: WeatherData[]): number {
    let risk = 0;

    // Check recent rainfall
    const recentRainfall = historical.slice(0, 30).reduce((sum, data) => sum + data.rainfall, 0);
    if (recentRainfall < 10) risk += 40; // Very low rainfall in 30 days

    // Check forecast rainfall
    const forecastRainfall = forecast.reduce((sum, day) => sum + day.rainfall, 0);
    if (forecastRainfall < 5) risk += 30; // Low forecasted rainfall

    // Check humidity levels
    if (current.humidity < 30) risk += 20;

    return Math.min(risk, 100);
  }

  private static assessFloodRisk(current: WeatherData, forecast: WeatherForecast[], alerts: WeatherAlert[]): number {
    let risk = 0;

    // Heavy current rainfall
    if (current.rainfall > 25) risk += 50;

    // Heavy forecasted rainfall
    const heavyRainDays = forecast.filter(day => day.rainfall > 20).length;
    risk += heavyRainDays * 15;

    // Flood alerts
    const floodAlerts = alerts.filter(alert => alert.type === 'flood');
    risk += floodAlerts.length * 30;

    return Math.min(risk, 100);
  }

  private static assessTemperatureStress(current: WeatherData, forecast: WeatherForecast[], cropType: string): number {
    let risk = 0;

    // Crop-specific temperature thresholds
    const tempThresholds: { [key: string]: { max: number; min: number } } = {
      'Rice': { max: 37, min: 10 },
      'Wheat': { max: 32, min: 5 },
      'Cotton': { max: 40, min: 15 },
      'Sugarcane': { max: 42, min: 12 },
      'Maize': { max: 35, min: 8 }
    };

    const threshold = tempThresholds[cropType] || { max: 35, min: 10 };

    // Current temperature stress
    if (current.temperature_max > threshold.max) risk += 25;
    if (current.temperature_min < threshold.min) risk += 20;

    // Forecast temperature stress
    forecast.forEach(day => {
      if (day.temperature_max > threshold.max) risk += 10;
      if (day.temperature_min < threshold.min) risk += 8;
    });

    return Math.min(risk, 100);
  }

  private static assessWindDamage(current: WeatherData, forecast: WeatherForecast[]): number {
    let risk = 0;

    // Current wind speed
    if (current.wind_speed > 25) risk += 40;
    else if (current.wind_speed > 15) risk += 20;

    // Forecast wind speeds
    forecast.forEach(day => {
      if (day.wind_speed > 25) risk += 15;
      else if (day.wind_speed > 15) risk += 8;
    });

    return Math.min(risk, 100);
  }

  private static assessHumidityDiseaseRisk(current: WeatherData, forecast: WeatherForecast[], cropType: string): number {
    let risk = 0;

    // High humidity promotes fungal diseases
    if (current.humidity > 85) risk += 25;

    // Persistent high humidity
    const highHumidityDays = forecast.filter(day => day.humidity > 80).length;
    risk += highHumidityDays * 10;

    // Crop-specific disease susceptibility
    const susceptibleCrops = ['Rice', 'Wheat', 'Cotton'];
    if (susceptibleCrops.includes(cropType)) {
      risk += 15;
    }

    return Math.min(risk, 100);
  }

  private static calculateOverallRisk(riskFactors: RiskAssessment['risk_factors'], alerts: WeatherAlert[]): number {
    const weights = {
      drought_risk: 0.25,
      flood_risk: 0.25,
      temperature_stress: 0.2,
      wind_damage: 0.15,
      humidity_diseases: 0.15
    };

    let weightedRisk = Object.entries(riskFactors).reduce((sum, [factor, value]) => {
      return sum + (value * weights[factor as keyof typeof weights]);
    }, 0);

    // Add alert severity
    alerts.forEach(alert => {
      if (alert.severity === 'extreme') weightedRisk += 20;
      else if (alert.severity === 'severe') weightedRisk += 15;
      else if (alert.severity === 'moderate') weightedRisk += 10;
    });

    return Math.min(weightedRisk, 100);
  }

  private static getRiskLevel(riskScore: number): 'low' | 'medium' | 'high' | 'severe' {
    if (riskScore >= 75) return 'severe';
    if (riskScore >= 50) return 'high';
    if (riskScore >= 25) return 'medium';
    return 'low';
  }

  private static generateRecommendations(
    riskFactors: RiskAssessment['risk_factors'],
    cropType: string,
    alerts: WeatherAlert[]
  ): string[] {
    const recommendations: string[] = [];

    if (riskFactors.drought_risk > 50) {
      recommendations.push('Implement water conservation measures and consider drought-resistant crop varieties');
      recommendations.push('Monitor soil moisture levels closely');
    }

    if (riskFactors.flood_risk > 50) {
      recommendations.push('Ensure proper drainage systems are in place');
      recommendations.push('Consider flood-resistant crop varieties');
    }

    if (riskFactors.temperature_stress > 50) {
      recommendations.push('Provide shade cover during extreme heat');
      recommendations.push('Adjust irrigation schedule for temperature stress');
    }

    if (riskFactors.wind_damage > 50) {
      recommendations.push('Install windbreaks and secure loose structures');
      recommendations.push('Consider harvesting early if crops are mature');
    }

    if (riskFactors.humidity_diseases > 50) {
      recommendations.push('Apply preventive fungicide treatments');
      recommendations.push('Improve air circulation around crops');
    }

    // Alert-specific recommendations
    alerts.forEach(alert => {
      if (alert.type === 'storm') {
        recommendations.push('Secure all farm equipment and structures before storm arrival');
      }
      if (alert.type === 'hail') {
        recommendations.push('Deploy hail protection nets if available');
      }
    });

    return recommendations;
  }

  private static calculateInsuranceMultiplier(riskScore: number, farmArea: number): number {
    let multiplier = 1.0;

    // Base risk adjustment
    if (riskScore >= 75) multiplier += 0.5;
    else if (riskScore >= 50) multiplier += 0.3;
    else if (riskScore >= 25) multiplier += 0.15;

    // Area-based adjustment (larger farms = slight discount due to diversification)
    if (farmArea > 10) multiplier -= 0.05;
    else if (farmArea > 5) multiplier -= 0.03;

    return Math.max(multiplier, 0.8); // Minimum 80% of base premium
  }

  private static categorizeAlertType(event: string): WeatherAlert['type'] {
    const eventLower = event.toLowerCase();
    if (eventLower.includes('drought')) return 'drought';
    if (eventLower.includes('flood') || eventLower.includes('rain')) return 'flood';
    if (eventLower.includes('storm') || eventLower.includes('thunder')) return 'storm';
    if (eventLower.includes('hail')) return 'hail';
    if (eventLower.includes('frost') || eventLower.includes('freeze')) return 'frost';
    if (eventLower.includes('heat')) return 'heat_wave';
    return 'storm'; // Default
  }

  private static mapSeverity(tags: string[]): WeatherAlert['severity'] {
    if (!tags) return 'moderate';
    const tagString = tags.join(' ').toLowerCase();
    if (tagString.includes('extreme')) return 'extreme';
    if (tagString.includes('severe')) return 'severe';
    if (tagString.includes('minor')) return 'minor';
    return 'moderate';
  }

  private static getDefaultRiskAssessment(): RiskAssessment {
    return {
      overall_risk: 25,
      risk_level: 'medium',
      risk_factors: {
        drought_risk: 20,
        flood_risk: 15,
        temperature_stress: 25,
        wind_damage: 10,
        humidity_diseases: 30
      },
      recommendations: ['Monitor weather conditions regularly', 'Maintain proper crop care practices'],
      insurance_multiplier: 1.0
    };
  }
}
