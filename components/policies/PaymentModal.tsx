import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { X, CreditCard, Shield, Loader as Loader2 } from 'lucide-react-native';

interface PaymentModalProps {
  visible: boolean;
  policy: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function PaymentModal({ visible, policy, onClose, onSuccess }: PaymentModalProps) {
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    if (!policy) return;

    setProcessing(true);
    
    try {
      // Simulate Razorpay payment flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real implementation, this would:
      // 1. Create order via Supabase Edge Function
      // 2. Open Razorpay checkout
      // 3. Verify payment signature
      // 4. Update policy status
      
      onSuccess();
    } catch (error) {
      Alert.alert('Payment Failed', 'Please try again');
    } finally {
      setProcessing(false);
    }
  };

  if (!policy) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Payment Confirmation</Text>
          <TouchableOpacity onPress={onClose} disabled={processing}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.policyInfo}>
            <Shield size={48} color="#4CAF50" />
            <Text style={styles.policyName}>{policy.name}</Text>
            <Text style={styles.cropName}>{policy.crop} Insurance</Text>
          </View>

          <View style={styles.paymentDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Coverage Amount:</Text>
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
            <View style={[styles.detailRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount:</Text>
              <Text style={styles.totalValue}>₹{policy.premium.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.paymentMethods}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.paymentOption}>
              <CreditCard size={20} color="#4CAF50" />
              <Text style={styles.paymentMethodText}>Razorpay (UPI, Cards, Net Banking)</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.payButton, processing && styles.disabledButton]}
            onPress={handlePayment}
            disabled={processing}
          >
            {processing ? (
              <Loader2 size={20} color="#FFF" />
            ) : (
              <>
                <CreditCard size={20} color="#FFF" />
                <Text style={styles.payButtonText}>
                  Pay ₹{policy.premium.toLocaleString()}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            By proceeding, you agree to our terms and conditions. Your payment is secured with 256-bit SSL encryption.
          </Text>
        </View>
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
  content: {
    flex: 1,
    padding: 20,
  },
  policyInfo: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  policyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    marginBottom: 4,
  },
  cropName: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  paymentDetails: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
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
  totalRow: {
    borderBottomWidth: 0,
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  paymentMethods: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  paymentMethodText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },
  payButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    minHeight: 52,
  },
  disabledButton: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
});