import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { X, FileText, CreditCard, MapPin, Upload, Eye } from 'lucide-react-native';

interface DigitalLockerProps {
  visible: boolean;
  onClose: () => void;
}

interface Document {
  id: string;
  name: string;
  type: 'aadhaar' | 'bank' | 'land' | 'other';
  uploadDate: string;
  verified: boolean;
}

export function DigitalLocker({ visible, onClose }: DigitalLockerProps) {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Aadhaar Card',
      type: 'aadhaar',
      uploadDate: '2024-01-15',
      verified: true,
    },
    {
      id: '2',
      name: 'Bank Account Details',
      type: 'bank',
      uploadDate: '2024-01-15',
      verified: true,
    },
    {
      id: '3',
      name: 'Land Record - Plot A',
      type: 'land',
      uploadDate: '2024-01-16',
      verified: false,
    },
  ]);

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'aadhaar':
        return FileText;
      case 'bank':
        return CreditCard;
      case 'land':
        return MapPin;
      default:
        return FileText;
    }
  };

  const handleUploadDocument = () => {
    Alert.alert(
      'Upload Document',
      'Choose document type',
      [
        { text: 'Aadhaar Card', onPress: () => uploadDocument('aadhaar') },
        { text: 'Bank Details', onPress: () => uploadDocument('bank') },
        { text: 'Land Record', onPress: () => uploadDocument('land') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const uploadDocument = (type: string) => {
    // Simulate document upload
    Alert.alert('Success', 'Document uploaded successfully! Verification may take 24-48 hours.');
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Digital Locker</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.securityNotice}>
            <Text style={styles.securityTitle}>🔒 Bank-Level Security</Text>
            <Text style={styles.securityText}>
              Your documents are encrypted and stored securely. Only you can access them.
            </Text>
          </View>

          <View style={styles.documentsContainer}>
            <Text style={styles.sectionTitle}>Your Documents</Text>
            
            {documents.map((doc) => {
              const IconComponent = getDocumentIcon(doc.type);
              return (
                <View key={doc.id} style={styles.documentItem}>
                  <View style={styles.documentInfo}>
                    <View style={styles.documentIcon}>
                      <IconComponent size={20} color="#4CAF50" />
                    </View>
                    <View style={styles.documentDetails}>
                      <Text style={styles.documentName}>{doc.name}</Text>
                      <Text style={styles.documentDate}>
                        Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
                      </Text>
                      <View style={styles.verificationStatus}>
                        {doc.verified ? (
                          <>
                            <View style={styles.verifiedDot} />
                            <Text style={styles.verifiedText}>Verified</Text>
                          </>
                        ) : (
                          <>
                            <View style={styles.pendingDot} />
                            <Text style={styles.pendingText}>Pending Verification</Text>
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.viewButton}>
                    <Eye size={16} color="#666" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          <TouchableOpacity style={styles.uploadButton} onPress={handleUploadDocument}>
            <Upload size={20} color="#FFF" />
            <Text style={styles.uploadButtonText}>Upload New Document</Text>
          </TouchableOpacity>

          <View style={styles.infoContainer}>
            <Text style={styles.infoTitle}>Supported Documents</Text>
            <Text style={styles.infoItem}>• Aadhaar Card (for eKYC verification)</Text>
            <Text style={styles.infoItem}>• Bank Account Details (for claim payouts)</Text>
            <Text style={styles.infoItem}>• Land Records (for ownership verification)</Text>
            <Text style={styles.infoItem}>• Other supporting documents</Text>
          </View>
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
  content: {
    flex: 1,
    padding: 20,
  },
  securityNotice: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  securityText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
  },
  documentsContainer: {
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
    marginBottom: 16,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentDetails: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  documentDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  verificationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  pendingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFC107',
    marginRight: 6,
  },
  verifiedText: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '500',
  },
  pendingText: {
    fontSize: 11,
    color: '#FFC107',
    fontWeight: '500',
  },
  viewButton: {
    padding: 8,
  },
  uploadButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  uploadButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  infoContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
});