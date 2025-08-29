import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardCard } from '@/components/dashboard/DashboardCard';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { QuickActionCard } from '@/components/dashboard/QuickActionCard';
import { PolicyService, NotificationService } from '@/services';
import {
  Shield,
  TrendingUp,
  FileText,
  Bell,
  Camera,
  MapPin,
  CreditCard,
} from 'lucide-react-native';

export default function DashboardScreen() {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    activePolicies: 0,
    totalCoverage: 0,
    pendingClaims: 0,
    upcomingPayments: 0,
  });
  const [notifications, setNotifications] = useState<any[]>([]);

  const loadDashboardData = async () => {
    if (!user?.id) return;

    try {
      // Load dashboard statistics
      const stats = await PolicyService.getDashboardStats(user.id);
      setDashboardData(stats);

      // Load recent notifications
      const userNotifications = await NotificationService.getUserNotifications(user.id, 5);
      setNotifications(userNotifications);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const quickActions = [
    {
      title: 'File Claim',
      icon: Camera,
      color: '#FF6B6B',
      onPress: () => router.push('/claims'),
    },
    {
      title: 'View Policies',
      icon: Shield,
      color: '#4CAF50',
      onPress: () => router.push('/policies'),
    },
    {
      title: 'Update Farm',
      icon: MapPin,
      color: '#2196F3',
      onPress: () => router.push('/farm-map'),
    },
    {
      title: 'Pay Premium',
      icon: CreditCard,
      color: '#FFC107',
      onPress: () => router.push('/policies'),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back,</Text>
        <Text style={styles.userName}>{user?.user_metadata?.fullName || 'Farmer'}</Text>
      </View>

      <View style={styles.statsContainer}>
        <DashboardCard
          title="Active Policies"
          value={dashboardData.activePolicies.toString()}
          icon={Shield}
          color="#4CAF50"
        />
        <DashboardCard
          title="Total Coverage"
          value={`₹${(dashboardData.totalCoverage / 1000)}K`}
          icon={TrendingUp}
          color="#2196F3"
        />
        <DashboardCard
          title="Pending Claims"
          value={dashboardData.pendingClaims.toString()}
          icon={FileText}
          color="#FF6B6B"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsContainer}>
          {quickActions.map((action, index) => (
            <QuickActionCard key={index} {...action} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Notifications</Text>
          <TouchableOpacity onPress={() => NotificationService.markAllAsRead(user?.id || '')}>
            <Bell size={20} color="#4CAF50" />
          </TouchableOpacity>
        </View>
        {loading ? (
          <Text style={styles.loadingText}>Loading notifications...</Text>
        ) : notifications.length > 0 ? (
          notifications.slice(0, 2).map((notification) => (
            <NotificationCard
              key={notification.id}
              title={notification.title}
              message={notification.message}
              time={new Date(notification.created_at).toLocaleString()}
              type={notification.priority === 'high' || notification.priority === 'urgent' ? 'warning' : 'info'}
            />
          ))
        ) : (
          <Text style={styles.noDataText}>No recent notifications</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    padding: 20,
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20,
  },
});