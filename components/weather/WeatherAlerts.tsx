import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { 
  AlertTriangle, 
  CloudRain, 
  Zap, 
  Wind, 
  Thermometer,
  Snowflake,
  Clock
} from 'lucide-react-native';
import { WeatherAlert } from '@/services/WeatherService';

interface WeatherAlertsProps {
  alerts: WeatherAlert[];
}

export function WeatherAlerts({ alerts }: WeatherAlertsProps) {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'drought': return Thermometer;
      case 'flood': return CloudRain;
      case 'storm': return Zap;
      case 'hail': return Snowflake;
      case 'frost': return Snowflake;
      case 'heat_wave': return Thermometer;
      default: return Wind;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'extreme': return '#B71C1C';
      case 'severe': return '#F44336';
      case 'moderate': return '#FF9800';
      case 'minor': return '#FFC107';
      default: return '#999';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationHours = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60));
    
    if (durationHours < 24) {
      return `${durationHours}h duration`;
    } else {
      const days = Math.round(durationHours / 24);
      return `${days} day${days > 1 ? 's' : ''} duration`;
    }
  };

  if (alerts.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <AlertTriangle size={20} color="#4CAF50" />
          <Text style={styles.title}>Weather Alerts</Text>
        </View>
        <View style={styles.noAlerts}>
          <Text style={styles.noAlertsText}>No active weather alerts</Text>
          <Text style={styles.noAlertsSubtext}>Weather conditions are currently stable</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AlertTriangle size={20} color="#F44336" />
        <Text style={styles.title}>Weather Alerts ({alerts.length})</Text>
      </View>

      <ScrollView style={styles.alertsList} nestedScrollEnabled>
        {alerts.map((alert, index) => {
          const AlertIcon = getAlertIcon(alert.type);
          const severityColor = getSeverityColor(alert.severity);
          
          return (
            <View key={index} style={[styles.alertItem, { borderLeftColor: severityColor }]}>
              <View style={styles.alertHeader}>
                <View style={styles.alertTitleRow}>
                  <AlertIcon size={16} color={severityColor} />
                  <Text style={styles.alertTitle}>{alert.title}</Text>
                  <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                    <Text style={styles.severityText}>{alert.severity.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.alertDescription} numberOfLines={3}>
                {alert.description}
              </Text>

              <View style={styles.alertFooter}>
                <View style={styles.timeInfo}>
                  <Clock size={12} color="#666" />
                  <Text style={styles.timeText}>
                    {formatDateTime(alert.start_time)} - {formatDateTime(alert.end_time)}
                  </Text>
                </View>
                <Text style={styles.duration}>{formatDuration(alert.start_time, alert.end_time)}</Text>
              </View>

              {alert.affected_areas.length > 0 && (
                <View style={styles.affectedAreas}>
                  <Text style={styles.areasLabel}>Affected Areas:</Text>
                  <Text style={styles.areasText}>{alert.affected_areas.join(', ')}</Text>
                </View>
              )}
            </View>
          );
        })}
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
  noAlerts: {
    alignItems: 'center',
    padding: 20,
  },
  noAlertsText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '500',
    marginBottom: 4,
  },
  noAlertsSubtext: {
    fontSize: 14,
    color: '#999',
  },
  alertsList: {
    maxHeight: 200,
  },
  alertItem: {
    backgroundColor: '#FAFAFA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  alertHeader: {
    marginBottom: 8,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  severityText: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: 'bold',
  },
  alertDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  duration: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
  },
  affectedAreas: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  areasLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
    marginRight: 6,
  },
  areasText: {
    fontSize: 11,
    color: '#666',
    flex: 1,
  },
});
