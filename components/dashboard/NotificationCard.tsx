import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TriangleAlert as AlertTriangle, CircleCheck as CheckCircle, Info, X } from 'lucide-react-native';

interface NotificationCardProps {
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'error';
  onDismiss?: () => void;
}

export function NotificationCard({ title, message, time, type, onDismiss }: NotificationCardProps) {
  const getIconAndColor = () => {
    switch (type) {
      case 'warning':
        return { icon: AlertTriangle, color: '#FFC107' };
      case 'success':
        return { icon: CheckCircle, color: '#4CAF50' };
      case 'error':
        return { icon: X, color: '#FF6B6B' };
      default:
        return { icon: Info, color: '#2196F3' };
    }
  };

  const { icon: Icon, color } = getIconAndColor();

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon size={16} color={color} />
            <Text style={styles.title}>{title}</Text>
          </View>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={styles.message}>{message}</Text>
      </View>
      {onDismiss && (
        <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
          <X size={16} color="#999" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  message: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  dismissButton: {
    marginLeft: 12,
    padding: 4,
  },
});