import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  CloudSnow, 
  Zap, 
  Wind,
  Thermometer,
  Droplets,
  Eye,
  AlertTriangle
} from 'lucide-react-native';

interface WeatherCardProps {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  riskLevel: 'low' | 'medium' | 'high' | 'severe';
  location?: string;
}

export function WeatherCard({
  temperature,
  condition,
  humidity,
  windSpeed,
  rainfall,
  riskLevel,
  location
}: WeatherCardProps) {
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

  const WeatherIcon = getWeatherIcon(condition);
  const riskColor = getRiskColor(riskLevel);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.locationRow}>
          <Text style={styles.location}>{location || 'Current Location'}</Text>
          <View style={[styles.riskBadge, { backgroundColor: riskColor }]}>
            <AlertTriangle size={12} color="#FFF" />
            <Text style={styles.riskText}>{riskLevel.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.mainWeather}>
        <View style={styles.temperatureSection}>
          <WeatherIcon size={48} color="#4CAF50" />
          <Text style={styles.temperature}>{Math.round(temperature)}°C</Text>
        </View>
        <Text style={styles.condition}>{condition}</Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Droplets size={16} color="#2196F3" />
          <Text style={styles.detailLabel}>Humidity</Text>
          <Text style={styles.detailValue}>{humidity}%</Text>
        </View>

        <View style={styles.detailItem}>
          <Wind size={16} color="#607D8B" />
          <Text style={styles.detailLabel}>Wind</Text>
          <Text style={styles.detailValue}>{windSpeed} m/s</Text>
        </View>

        <View style={styles.detailItem}>
          <CloudRain size={16} color="#3F51B5" />
          <Text style={styles.detailLabel}>Rain</Text>
          <Text style={styles.detailValue}>{rainfall} mm</Text>
        </View>
      </View>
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
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  mainWeather: {
    alignItems: 'center',
    marginBottom: 16,
  },
  temperatureSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  temperature: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  condition: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});
