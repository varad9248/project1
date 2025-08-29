import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { X, Camera, Upload, Trash2, CircleCheck as CheckCircle } from 'lucide-react-native';

interface EvidenceCaptureProps {
  visible: boolean;
  claimId: string | null;
  onClose: () => void;
  onComplete: () => void;
}

interface Evidence {
  id: string;
  uri: string;
  type: 'photo' | 'video';
  timestamp: Date;
  location?: { latitude: number; longitude: number };
}

export function EvidenceCapture({ visible, claimId, onClose, onComplete }: EvidenceCaptureProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleTakePhoto = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Permission Required', 'Camera access is needed to capture evidence');
        return;
      }
    }
    setShowCamera(true);
  };

  const addEvidence = (uri: string, type: 'photo' | 'video') => {
    const newEvidence: Evidence = {
      id: Date.now().toString(),
      uri,
      type,
      timestamp: new Date(),
    };
    setEvidence(prev => [...prev, newEvidence]);
    setShowCamera(false);
  };

  const removeEvidence = (id: string) => {
    setEvidence(prev => prev.filter(e => e.id !== id));
  };

  const uploadEvidence = async () => {
    if (evidence.length === 0) {
      Alert.alert('No Evidence', 'Please capture at least one photo or video');
      return;
    }

    setUploading(true);
    try {
      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000));
      onComplete();
    } catch (error) {
      Alert.alert('Upload Failed', 'Please try again');
    } finally {
      setUploading(false);
    }
  };

  if (showCamera) {
    return (
      <Modal visible={visible} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera}>
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.captureButton}
                onPress={() => addEvidence('mock-photo-uri', 'photo')}
              >
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.closeCamera}
              onPress={() => setShowCamera(false)}
            >
              <X size={24} color="#FFF" />
            </TouchableOpacity>
          </CameraView>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Add Evidence</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>Evidence Guidelines</Text>
            <Text style={styles.instructions}>
              • Take clear photos showing the damage{'\n'}
              • Include wide shots and close-up details{'\n'}
              • Ensure good lighting for visibility{'\n'}
              • GPS location will be automatically tagged
            </Text>
          </View>

          <TouchableOpacity style={styles.captureEvidenceButton} onPress={handleTakePhoto}>
            <Camera size={20} color="#FFF" />
            <Text style={styles.captureEvidenceText}>Take Photo</Text>
          </TouchableOpacity>

          {evidence.length > 0 && (
            <View style={styles.evidenceContainer}>
              <Text style={styles.evidenceTitle}>Captured Evidence ({evidence.length})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {evidence.map((item) => (
                  <View key={item.id} style={styles.evidenceItem}>
                    <View style={styles.evidencePreview}>
                      <Camera size={32} color="#4CAF50" />
                    </View>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeEvidence(item.id)}
                    >
                      <Trash2 size={16} color="#FF6B6B" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.uploadButton,
              evidence.length === 0 && styles.disabledButton,
              uploading && styles.disabledButton,
            ]}
            onPress={uploadEvidence}
            disabled={evidence.length === 0 || uploading}
          >
            {uploading ? (
              <Text style={styles.uploadButtonText}>Uploading...</Text>
            ) : (
              <>
                <Upload size={20} color="#FFF" />
                <Text style={styles.uploadButtonText}>Upload Evidence</Text>
              </>
            )}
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
  instructionsContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  captureEvidenceButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  captureEvidenceText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  evidenceContainer: {
    marginBottom: 20,
  },
  evidenceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  evidenceItem: {
    marginRight: 12,
    position: 'relative',
  },
  evidencePreview: {
    width: 80,
    height: 80,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  uploadButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  uploadButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
  closeCamera: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
});