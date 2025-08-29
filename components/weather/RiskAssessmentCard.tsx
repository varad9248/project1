import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { 
  AlertTriangle, 
  Shield, 
  Thermometer, 
  CloudRain, 
  Wind,
  Droplets,
  TrendingUp
} from 'lucide-react-native';
import { RiskAssessment } from '@/services/WeatherService';

interface RiskAssessmentCardProps {
  assessment: RiskAssessment;
}

export function RiskAssessmentCard({ assessment }: RiskAssessmentCardProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FFC107';
      case 'high': return '#FF9800';
      case 'severe': return '#F44336';
      default: return '#999';
    }
  };

  const getRiskFactorIcon = (factor: string) => {
    switch (factor) {
      case 'drought_risk': return CloudRain;
      case 'flood_risk': return CloudRain;
      case 'temperature_stress': return Thermometer;
      case 'wind_damage': return Wind;
      case 'humidity_diseases': return Droplets;
      default: return AlertTriangle;
    }
  };

  const formatFactorName = (factor: string) => {
    return factor.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const riskColor = getRiskColor(assessment.risk_level);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Shield size={20} color="#4CAF50" />
        <Text style={styles.title}>Risk Assessment</Text>
        <View style={[styles.overallRiskBadge, { backgroundColor: riskColor }]}>
          <Text style={styles.overallRiskText}>
            {assessment.risk_level.toUpperCase()} ({assessment.overall_risk}%)
          </Text>
        </View>
      </View>

      <View style={styles.riskFactors}>
        <Text style={styles.sectionTitle}>Risk Factors</Text>
        {Object.entries(assessment.risk_factors).map(([factor, value]) => {
          const Icon = getRiskFactorIcon(factor);
          const factorColor = getRiskColor(value >= 75 ? 'severe' : value >= 50 ? 'high' : value >= 25 ? 'medium' : 'low');
          
          return (
            <View key={factor} style={styles.riskFactor}>
              <View style={styles.factorHeader}>
                <Icon size={16} color={factorColor} />
                <Text style={styles.factorName}>{formatFactorName(factor)}</Text>
                <Text style={[styles.factorValue, { color: factorColor }]}>
                  {Math.round(value)}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${value}%`, backgroundColor: factorColor }
                  ]} 
                />
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.premiumSection}>
        <View style={styles.premiumHeader}>
          <TrendingUp size={16} color="#FF9800" />
          <Text style={styles.premiumTitle}>Insurance Impact</Text>
        </View>
        <Text style={styles.premiumText}>
          Premium Multiplier: {assessment.insurance_multiplier.toFixed(2)}x
        </Text>
        <Text style={styles.premiumSubtext}>
          {assessment.insurance_multiplier > 1.2 
            ? 'High risk area - increased premium'
            : assessment.insurance_multiplier > 1.0
            ? 'Moderate risk - slight premium increase'
            : 'Low risk area - standard premium'
          }
        </Text>
      </View>

      {assessment.recommendations.length > 0 && (
        <View style={styles.recommendations}>
          <Text style={styles.sectionTitle}>Recommendations</Text>
          <ScrollView style={styles.recommendationsList} nestedScrollEnabled>
            {assessment.recommendations.map((recommendation, index) => (
              <View key={index} style={styles.recommendation}>
                <Text style={styles.recommendationBullet}>•</Text>
                <Text style={styles.recommendationText}>{recommendation}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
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
    flex: 1,
  },
  overallRiskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  overallRiskText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  riskFactors: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  riskFactor: {
    marginBottom: 12,
  },
  factorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  factorName: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  factorValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  premiumSection: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  premiumTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9800',
    marginLeft: 6,
  },
  premiumText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  premiumSubtext: {
    fontSize: 12,
    color: '#666',
  },
  recommendations: {
    maxHeight: 120,
  },
  recommendationsList: {
    maxHeight: 100,
  },
  recommendation: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingRight: 8,
  },
  recommendationBullet: {
    fontSize: 16,
    color: '#4CAF50',
    marginRight: 8,
    marginTop: 2,
  },
  recommendationText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
    lineHeight: 18,
  },
});
