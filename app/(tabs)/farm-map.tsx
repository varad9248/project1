import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import MapView, { Polygon, Marker } from 'react-native-maps';
import { useAuth } from '@/contexts/AuthContext';
import { LocationService } from '@/services/LocationService';
import { FarmService, type FarmCoordinate } from '@/services';
import { Save, MapPin, Trash2, CreditCard as Edit } from 'lucide-react-native';

export default function FarmMapScreen() {
  const { user } = useAuth();
  const [region, setRegion] = useState({
    latitude: 20.5937,
    longitude: 78.9629,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [farmBoundaries, setFarmBoundaries] = useState<any[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPolygon, setCurrentPolygon] = useState<FarmCoordinate[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFarmBoundaries = async () => {
    if (!user?.id) return;

    try {
      const boundaries = await FarmService.getUserFarmBoundaries(user.id);
      setFarmBoundaries(boundaries);
    } catch (error) {
      console.error('Error loading farm boundaries:', error);
      Alert.alert('Error', 'Failed to load farm boundaries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCurrentLocation();
    loadFarmBoundaries();
  }, [user?.id]);

  const getCurrentLocation = async () => {
    try {
      const location = await LocationService.getCurrentLocation();
      setRegion({
        ...region,
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get current location');
    }
  };

  const handleMapPress = (event: any) => {
    if (!isDrawing) return;

    const { coordinate } = event.nativeEvent;
    setCurrentPolygon(prev => [...prev, coordinate]);
  };

  const saveFarmBoundary = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'Please log in to save farm boundaries');
      return;
    }

    if (currentPolygon.length < 3) {
      Alert.alert('Error', 'Please mark at least 3 points to create a boundary');
      return;
    }

    try {
      const area = FarmService.calculatePolygonArea(currentPolygon);
      const validation = FarmService.validateBoundaryCoordinates(currentPolygon);
      
      if (!validation.isValid) {
        Alert.alert('Validation Error', validation.errors.join('\n'));
        return;
      }

      const newBoundary = await FarmService.createFarmBoundary({
        userId: user.id,
        name: `Farm Plot ${farmBoundaries.length + 1}`,
        coordinates: currentPolygon,
        areaHectares: area,
      });

      setFarmBoundaries(prev => [...prev, newBoundary]);
      setCurrentPolygon([]);
      setIsDrawing(false);
      Alert.alert('Success', `Farm boundary saved! Area: ${area.toFixed(2)} hectares`);
    } catch (error) {
      console.error('Error saving farm boundary:', error);
      Alert.alert('Error', 'Failed to save farm boundary. Please try again.');
    }
  };

  const clearCurrentDrawing = () => {
    setCurrentPolygon([]);
    setIsDrawing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Farm Mapping</Text>
        <Text style={styles.subtitle}>Mark your farm boundaries for accurate coverage</Text>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={handleMapPress}
          mapType="satellite"
        >
          {/* Existing farm boundaries */}
          {farmBoundaries.map((boundary) => (
            <Polygon
              key={boundary.id}
              coordinates={boundary.coordinates}
              fillColor="rgba(76, 175, 80, 0.3)"
              strokeColor="#4CAF50"
              strokeWidth={2}
            />
          ))}

          {/* Current drawing polygon */}
          {currentPolygon.length > 2 && (
            <Polygon
              coordinates={currentPolygon}
              fillColor="rgba(255, 193, 7, 0.3)"
              strokeColor="#FFC107"
              strokeWidth={2}
              lineDashPattern={[5, 5]}
            />
          )}

          {/* Markers for current polygon points */}
          {currentPolygon.map((coordinate, index) => (
            <Marker
              key={index}
              coordinate={coordinate}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={styles.markerDot} />
            </Marker>
          ))}
        </MapView>

        <View style={styles.mapControls}>
          {!isDrawing ? (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => setIsDrawing(true)}
            >
              <Edit size={20} color="#FFF" />
              <Text style={styles.buttonText}>Draw Boundary</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.drawingControls}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={clearCurrentDrawing}
              >
                <Trash2 size={20} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryButton, { flex: 1, marginLeft: 12 }]}
                onPress={saveFarmBoundary}
                disabled={currentPolygon.length < 3}
              >
                <Save size={20} color="#FFF" />
                <Text style={styles.buttonText}>Save Boundary</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.locationButton}
          onPress={getCurrentLocation}
        >
          <MapPin size={24} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      <View style={styles.farmList}>
        <Text style={styles.farmListTitle}>Saved Farm Plots ({farmBoundaries.length})</Text>
        {loading ? (
          <Text style={styles.loadingText}>Loading farm boundaries...</Text>
        ) : farmBoundaries.length > 0 ? (
          farmBoundaries.map((boundary) => (
            <View key={boundary.id} style={styles.farmItem}>
              <Text style={styles.farmName}>{boundary.name}</Text>
              <Text style={styles.farmArea}>{boundary.area_hectares.toFixed(2)} hectares</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>No farm plots saved yet</Text>
        )}
      </View>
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
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    minHeight: 52,
  },
  secondaryButton: {
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 52,
  },
  drawingControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  locationButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#FFF',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  markerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFC107',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  farmList: {
    backgroundColor: '#FFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    maxHeight: 150,
  },
  farmListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  farmItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  farmName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  farmArea: {
    fontSize: 14,
    color: '#666',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    padding: 10,
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 10,
  },
});