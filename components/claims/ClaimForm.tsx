import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { X, FileText, Calendar, MapPin } from 'lucide-react-native';

interface ClaimFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (claimData: any) => void;
}

export function ClaimForm({ visible, onClose, onSubmit }: ClaimFormProps) {
  const [formData, setFormData] = useState({
    claimType: '',
    crop: '',
    farmPlot: '',
    damageDescription: '',
    incidentDate: '',
    estimatedLoss: '',
  });

  const claimTypes = [
    'Drought Damage',
    'Flood Damage',
    'Pest Infestation',
    'Disease Outbreak',
    'Hail Damage',
    'Fire Damage',
    'Other',
  ];

  const handleSubmit = () => {
    const { claimType, crop, farmPlot, damageDescription, incidentDate } = formData;

    if (!claimType || !crop || !farmPlot || !damageDescription || !incidentDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    onSubmit(formData);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>File New Claim</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Claim Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.claimTypesContainer}>
                {claimTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.claimTypeButton,
                      formData.claimType === type && styles.selectedClaimType,
                    ]}
                    onPress={() => updateField('claimType', type)}
                  >
                    <Text
                      style={[
                        styles.claimTypeText,
                        formData.claimType === type && styles.selectedClaimTypeText,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Crop Type (e.g., Rice, Wheat)"
                value={formData.crop}
                onChangeText={(value) => updateField('crop', value)}
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Farm Plot (e.g., Plot A)"
                value={formData.farmPlot}
                onChangeText={(value) => updateField('farmPlot', value)}
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Incident Date (DD/MM/YYYY)"
                value={formData.incidentDate}
                onChangeText={(value) => updateField('incidentDate', value)}
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Estimated Loss (₹)"
                value={formData.estimatedLoss}
                onChangeText={(value) => updateField('estimatedLoss', value)}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Damage Description</Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the damage in detail..."
                value={formData.damageDescription}
                onChangeText={(value) => updateField('damageDescription', value)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <FileText size={20} color="#FFF" />
            <Text style={styles.submitButtonText}>Submit Claim</Text>
          </TouchableOpacity>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  claimTypesContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  claimTypeButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedClaimType: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  claimTypeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedClaimTypeText: {
    color: '#FFF',
  },
  inputContainer: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textAreaContainer: {
    height: 100,
  },
  input: {
    padding: 16,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    minHeight: 52,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});