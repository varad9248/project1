import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { X } from 'lucide-react-native';

interface PolicyComparisonProps {
  visible: boolean;
  policies: any[];
  onClose: () => void;
}

export function PolicyComparison({ visible, policies, onClose }: PolicyComparisonProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Policy Comparison</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal style={styles.comparisonContainer} showsHorizontalScrollIndicator={false}>
          {policies.map((policy, index) => (
            <View key={policy.id} style={styles.policyColumn}>
              <Text style={styles.policyName}>{policy.name}</Text>
              <Text style={styles.cropName}>{policy.crop}</Text>
              
              <View style={styles.comparisonRow}>
                <Text style={styles.rowLabel}>Coverage</Text>
                <Text style={styles.rowValue}>₹{policy.coverage.toLocaleString()}</Text>
              </View>
              
              <View style={styles.comparisonRow}>
                <Text style={styles.rowLabel}>Premium</Text>
                <Text style={styles.rowValue}>₹{policy.premium.toLocaleString()}</Text>
              </View>
              
              <View style={styles.comparisonRow}>
                <Text style={styles.rowLabel}>Duration</Text>
                <Text style={styles.rowValue}>{policy.duration}</Text>
              </View>

              <View style={styles.featuresSection}>
                <Text style={styles.featuresTitle}>Features</Text>
                {policy.features.map((feature: string, idx: number) => (
                  <Text key={idx} style={styles.feature}>✓ {feature}</Text>
                ))}
              </View>

              <TouchableOpacity style={styles.selectButton}>
                <Text style={styles.selectButtonText}>Select This Policy</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  comparisonContainer: {
    flex: 1,
    padding: 20,
  },
  policyColumn: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginRight: 16,
    width: 280,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  policyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cropName: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 20,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  rowLabel: {
    fontSize: 14,
    color: '#666',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  featuresSection: {
    marginTop: 20,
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
  selectButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});