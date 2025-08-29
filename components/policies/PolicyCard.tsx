import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CircleCheck as CheckCircle, Circle, Star } from 'lucide-react-native';

interface PolicyCardProps {
  policy: {
    id: string;
    name: string;
    crop: string;
    coverage: number;
    premium: number;
    duration: string;
    features: string[];
    popular?: boolean;
  };
  isSelected: boolean;
  onSelect: () => void;
  onPurchase: () => void;
}

export function PolicyCard({ policy, isSelected, onSelect, onPurchase }: PolicyCardProps) {
  return (
    <View style={[styles.card, policy.popular && styles.popularCard]}>
      {policy.popular && (
        <View style={styles.popularBadge}>
          <Star size={14} color="#FFF" />
          <Text style={styles.popularText}>Popular</Text>
        </View>
      )}

      <TouchableOpacity style={styles.selectButton} onPress={onSelect}>
        {isSelected ? (
          <CheckCircle size={24} color="#4CAF50" />
        ) : (
          <Circle size={24} color="#CCC" />
        )}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.policyName}>{policy.name}</Text>
        <Text style={styles.cropName}>{policy.crop}</Text>

        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Coverage:</Text>
            <Text style={styles.detailValue}>₹{policy.coverage.toLocaleString()}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Premium:</Text>
            <Text style={styles.detailValue}>₹{policy.premium.toLocaleString()}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{policy.duration}</Text>
          </View>
        </View>

        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Features:</Text>
          {policy.features.map((feature, index) => (
            <Text key={index} style={styles.feature}>
              • {feature}
            </Text>
          ))}
        </View>

        <TouchableOpacity style={styles.purchaseButton} onPress={onPurchase}>
          <Text style={styles.purchaseButtonText}>Purchase Policy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    position: 'relative',
  },
  popularCard: {
    borderColor: '#FFC107',
    borderWidth: 2,
  },
  popularBadge: {
    position: 'absolute',
    top: -1,
    right: 20,
    backgroundColor: '#FFC107',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  popularText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  selectButton: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  content: {
    paddingRight: 40,
  },
  policyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cropName: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 16,
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  feature: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  purchaseButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});