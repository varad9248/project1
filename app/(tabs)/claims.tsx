import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { ClaimCard } from '@/components/claims/ClaimCard';
import { ClaimForm } from '@/components/claims/ClaimForm';
import { EvidenceCapture } from '@/components/claims/EvidenceCapture';
import { ClaimService } from '@/services';
import { Plus, Camera, FileText, Clock } from 'lucide-react-native';

export default function ClaimsScreen() {
  const { user } = useAuth();
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showEvidenceCapture, setShowEvidenceCapture] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<string | null>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadClaims = async () => {
    if (!user?.id) return;

    try {
      const userClaims = await ClaimService.getUserClaims(user.id);
      setClaims(userClaims);
    } catch (error) {
      console.error('Error loading claims:', error);
      Alert.alert('Error', 'Failed to load claims. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, [user?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'paid':
        return '#4CAF50';
      case 'submitted':
      case 'under_review':
        return '#FFC107';
      case 'investigating':
        return '#2196F3';
      case 'rejected':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const handleNewClaim = () => {
    setShowClaimForm(true);
  };

  const handleAddEvidence = (claimId: string) => {
    setSelectedClaim(claimId);
    setShowEvidenceCapture(true);
  };

  const getStatusStats = () => {
    const stats = claims.reduce(
      (acc, claim) => {
        if (claim.status === 'approved' || claim.status === 'paid') acc.approved++;
        else if (claim.status === 'submitted' || claim.status === 'under_review') acc.pending++;
        else acc.processing++;
        return acc;
      },
      { approved: 0, pending: 0, processing: 0 }
    );
    return stats;
  };

  const statusStats = getStatusStats();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Claims Management</Text>
        <Text style={styles.subtitle}>Track and manage your insurance claims</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{statusStats.approved}</Text>
          <Text style={styles.statLabel}>Approved</Text>
          <View style={[styles.statIndicator, { backgroundColor: '#4CAF50' }]} />
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{statusStats.pending}</Text>
          <Text style={styles.statLabel}>Under Review</Text>
          <View style={[styles.statIndicator, { backgroundColor: '#FFC107' }]} />
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{statusStats.processing}</Text>
          <Text style={styles.statLabel}>Processing</Text>
          <View style={[styles.statIndicator, { backgroundColor: '#2196F3' }]} />
        </View>
      </View>

      <ScrollView style={styles.claimsList} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text style={styles.loadingText}>Loading claims...</Text>
        ) : claims.length > 0 ? (
          claims.map((claim) => (
            <ClaimCard
              key={claim.id}
              claim={{
                id: claim.id,
                type: claim.claim_type.charAt(0).toUpperCase() + claim.claim_type.slice(1) + ' Damage',
                status: claim.status.charAt(0).toUpperCase() + claim.status.slice(1).replace('_', ' '),
                amount: claim.claimed_amount || claim.estimated_loss || 0,
                submittedDate: new Date(claim.submitted_at).toLocaleDateString(),
                crop: claim.crop_affected,
                farmPlot: claim.farm_plot,
                evidenceCount: 0, // TODO: Get actual evidence count
                statusColor: getStatusColor(claim.status),
              }}
              onAddEvidence={() => handleAddEvidence(claim.id)}
              onViewDetails={() => Alert.alert('Claim Details', `Viewing details for claim ${claim.claim_number}`)}
            />
          ))
        ) : (
          <Text style={styles.noDataText}>No claims found</Text>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.addButton} onPress={handleNewClaim}>
        <Plus size={24} color="#FFF" />
      </TouchableOpacity>

      <ClaimForm
        visible={showClaimForm}
        onClose={() => setShowClaimForm(false)}
        onSubmit={async (claimData) => {
          try {
            await ClaimService.submitClaim({
              userId: user?.id || '',
              policyId: claimData.policyId,
              claimType: claimData.claimType.toLowerCase().replace(' damage', ''),
              cropAffected: claimData.crop,
              farmPlot: claimData.farmPlot,
              incidentDate: claimData.incidentDate,
              estimatedLoss: parseFloat(claimData.estimatedLoss) || 0,
              damageDescription: claimData.damageDescription,
            });
            setShowClaimForm(false);
            Alert.alert('Success', 'Claim submitted successfully!');
            loadClaims(); // Refresh claims list
          } catch (error) {
            Alert.alert('Error', 'Failed to submit claim. Please try again.');
          }
        }}
      />

      <EvidenceCapture
        visible={showEvidenceCapture}
        claimId={selectedClaim}
        onClose={() => {
          setShowEvidenceCapture(false);
          setSelectedClaim(null);
        }}
        onComplete={() => {
          setShowEvidenceCapture(false);
          setSelectedClaim(null);
          Alert.alert('Success', 'Evidence uploaded successfully!');
          loadClaims(); // Refresh claims list
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    position: 'relative',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statIndicator: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    margin: 8,
  },
  claimsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    backgroundColor: '#4CAF50',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    padding: 40,
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    padding: 40,
  },
});