import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  CloudSnow, 
  Zap, 
  Calendar
} from 'lucide-react-native';
import { WeatherForecast } from '@/services/WeatherService';

interface ForecastCardProps {
  forecasts: WeatherForecast[];
}

export function ForecastCard({ forecasts }: ForecastCardProps) {
  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('rain')) return CloudRain;
    if (conditionLower.includes('snow')) return CloudSnow;
    if (conditionLower.includes('storm') || conditionLower.includes('thunder')) return Zap;
    if (conditionLower.includes('cloud')) return Cloud;
    return Sun;
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FFC107';
      case 'high': return '#FF9800';
      case 'severe': return '#F44336';
      default: return '#999';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Calendar size={20} color="#4CAF50" />
        <Text style={styles.title}>5-Day Forecast</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.forecastList}>
          {forecasts.map((forecast, index) => {
            const WeatherIcon = getWeatherIcon(forecast.weather_condition);
            const riskColor = getRiskColor(forecast.risk_level);

            return (
              <View key={index} style={styles.forecastItem}>
                <Text style={styles.date}>{formatDate(forecast.date)}</Text>
                
                <View style={styles.iconContainer}>
                  <WeatherIcon size={32} color="#4CAF50" />
                </View>

                <View style={styles.temperatures}>
                  <Text style={styles.tempMax}>{Math.round(forecast.temperature_max)}°</Text>
                  <Text style={styles.tempMin}>{Math.round(forecast.temperature_min)}°</Text>
                </View>

                <View style={styles.details}>
                  <Text style={styles.rainfall}>{forecast.rainfall}mm</Text>
                  <Text style={styles.humidity}>{forecast.humidity}%</Text>
                </View>

                <View style={[styles.riskIndicator, { backgroundColor: riskColor }]}>
                  <Text style={styles.riskLevel}>{forecast.risk_level[0].toUpperCase()}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  forecastList: {
    flexDirection: 'row',
  },
  forecastItem: {
    alignItems: 'center',
    marginRight: 20,
    minWidth: 80,
  },
  date: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  iconContainer: {
    marginBottom: 8,
  },
  temperatures: {
    alignItems: 'center',
    marginBottom: 8,
  },
  tempMax: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  tempMin: {
    fontSize: 14,
    color: '#999',
  },
  details: {
    alignItems: 'center',
    marginBottom: 8,
  },
  rainfall: {
    fontSize: 11,
    color: '#2196F3',
    fontWeight: '500',
  },
  humidity: {
    fontSize: 11,
    color: '#607D8B',
  },
  riskIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riskLevel: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: 'bold',
  },
});
