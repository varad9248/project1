import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { PolicyCard } from '@/components/policies/PolicyCard';
import { PolicyComparison } from '@/components/policies/PolicyComparison';
import { PaymentModal } from '@/components/policies/PaymentModal';
import { PolicyService } from '@/services';
import { Search, Filter, Plus } from 'lucide-react-native';

export default function PoliciesScreen() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([]);
  const [selectedPolicy, setSelectedPolicy] = useState<any>(null);
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPolicies = async () => {
    try {
      const availablePolicies = await PolicyService.getAvailablePolicies();
      setPolicies(availablePolicies);
    } catch (error) {
      console.error('Error loading policies:', error);
      Alert.alert('Error', 'Failed to load policies. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handlePolicySelect = (policyId: string) => {
    setSelectedPolicies(prev => {
      if (prev.includes(policyId)) {
        return prev.filter(id => id !== policyId);
      }
      return prev.length < 3 ? [...prev, policyId] : prev;
    });
  };

  const handlePurchase = (policy: any) => {
    setSelectedPolicy(policy);
    setShowPayment(true);
  };

  const filteredPolicies = policies.filter(policy =>
    policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    policy.crop_types.some((crop: string) => 
      crop.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Insurance Policies</Text>
        <Text style={styles.subtitle}>Choose the best protection for your crops</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search policies or crops..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={20} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {selectedPolicies.length > 1 && (
        <TouchableOpacity
          style={styles.compareButton}
          onPress={() => setShowComparison(true)}
        >
          <Text style={styles.compareButtonText}>
            Compare {selectedPolicies.length} Policies
          </Text>
        </TouchableOpacity>
      )}

      <ScrollView style={styles.policiesList} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text style={styles.loadingText}>Loading policies...</Text>
        ) : filteredPolicies.length > 0 ? (
          filteredPolicies.map((policy) => (
            <PolicyCard
              key={policy.id}
              policy={{
                id: policy.id,
                name: policy.name,
                crop: policy.crop_types.join(', '),
                coverage: policy.max_coverage_amount,
                premium: Math.round(policy.base_premium_rate * 10000), // Example calculation
                duration: `${policy.duration_months} months`,
                features: policy.features,
                popular: policy.is_popular
              }}
              isSelected={selectedPolicies.includes(policy.id)}
              onSelect={() => handlePolicySelect(policy.id)}
              onPurchase={() => handlePurchase(policy)}
            />
          ))
        ) : (
          <Text style={styles.noDataText}>No policies found</Text>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.addButton}>
        <Plus size={24} color="#FFF" />
      </TouchableOpacity>

      <PolicyComparison
        visible={showComparison}
        policies={policies.filter(p => selectedPolicies.includes(p.id))}
        onClose={() => setShowComparison(false)}
      />

      <PaymentModal
        visible={showPayment}
        policy={selectedPolicy}
        onClose={() => setShowPayment(false)}
        onSuccess={() => {
          setShowPayment(false);
          Alert.alert('Success', 'Policy purchased successfully!');
          loadPolicies(); // Refresh the policies list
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
  searchContainer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  filterButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  compareButton: {
    backgroundColor: '#4CAF50',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  compareButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  policiesList: {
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