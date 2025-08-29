import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Camera, Eye, FileText } from 'lucide-react-native';

interface ClaimCardProps {
  claim: {
    id: string;
    type: string;
    status: string;
    amount: number;
    submittedDate: string;
    crop: string;
    farmPlot: string;
    evidenceCount: number;
    statusColor: string;
  };
  onAddEvidence: () => void;
  onViewDetails: () => void;
}

export function ClaimCard({ claim, onAddEvidence, onViewDetails }: ClaimCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.claimType}>{claim.type}</Text>
          <View style={[styles.statusBadge, { backgroundColor: claim.statusColor }]}>
            <Text style={styles.statusText}>{claim.status}</Text>
          </View>
        </View>
        <Text style={styles.amount}>₹{claim.amount.toLocaleString()}</Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Crop:</Text>
          <Text style={styles.detailValue}>{claim.crop}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Farm Plot:</Text>
          <Text style={styles.detailValue}>{claim.farmPlot}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Submitted:</Text>
          <Text style={styles.detailValue}>{new Date(claim.submittedDate).toLocaleDateString()}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Evidence:</Text>
          <Text style={styles.detailValue}>{claim.evidenceCount} files</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onAddEvidence}>
          <Camera size={16} color="#4CAF50" />
          <Text style={styles.actionButtonText}>Add Evidence</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onViewDetails}>
          <Eye size={16} color="#2196F3" />
          <Text style={styles.actionButtonText}>View Details</Text>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleContainer: {
    flex: 1,
  },
  claimType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  details: {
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
    fontWeight: '500',
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flex: 1,
    marginHorizontal: 4,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
});