import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type Notification = Database['public']['Tables']['notifications']['Row'];
type NotificationInsert = Database['public']['Tables']['notifications']['Insert'];

export class NotificationService {
  
  // Get user notifications
  static async getUserNotifications(
    userId: string, 
    limit: number = 50
  ): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .or('expires_at.is.null,expires_at.gt.now()')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  // Get unread notification count
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('is_read', false)
        .or('expires_at.is.null,expires_at.gt.now()');

      if (error) throw error;
      return data?.length || 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  }

  // Mark notification as read
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read
  static async markAllAsRead(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Delete notification
  static async deleteNotification(notificationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Create notification (using database function)
  static async createNotification(notificationData: {
    userId: string;
    title: string;
    message: string;
    type?: 'weather_alert' | 'claim_update' | 'payment_due' | 'policy_expiry' | 'general';
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    actionUrl?: string;
    metadata?: any;
    expiresAt?: string;
  }): Promise<string> {
    try {
      const { data, error } = await supabase.rpc('create_notification', {
        user_id: notificationData.userId,
        title: notificationData.title,
        message: notificationData.message,
        notification_type: notificationData.type || 'general',
        priority: notificationData.priority || 'medium',
        action_url: notificationData.actionUrl,
        metadata: notificationData.metadata,
        expires_at: notificationData.expiresAt
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Get notifications by type
  static async getNotificationsByType(
    userId: string,
    type: 'weather_alert' | 'claim_update' | 'payment_due' | 'policy_expiry' | 'general',
    limit: number = 20
  ): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .eq('type', type)
        .or('expires_at.is.null,expires_at.gt.now()')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching notifications by type:', error);
      throw error;
    }
  }

  // Get high priority notifications
  static async getHighPriorityNotifications(
    userId: string,
    limit: number = 10
  ): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .in('priority', ['high', 'urgent'])
        .eq('is_read', false)
        .or('expires_at.is.null,expires_at.gt.now()')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching high priority notifications:', error);
      throw error;
    }
  }

  // Clean up expired notifications
  static async cleanupExpiredNotifications(): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .lt('expires_at', new Date().toISOString());

      if (error) throw error;
    } catch (error) {
      console.error('Error cleaning up expired notifications:', error);
      throw error;
    }
  }

  // Subscribe to real-time notifications
  static subscribeToNotifications(
    userId: string,
    onNotification: (notification: Notification) => void,
    onError?: (error: any) => void
  ) {
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          onNotification(payload.new as Notification);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  // Create weather alert notification
  static async createWeatherAlert(
    userId: string,
    weatherType: string,
    location: string,
    riskLevel: 'low' | 'medium' | 'high' | 'severe'
  ): Promise<void> {
    const priorityMap = {
      low: 'medium' as const,
      medium: 'medium' as const,
      high: 'high' as const,
      severe: 'urgent' as const
    };

    const messages = {
      low: `Weather advisory for ${location}. Monitor your crops and take necessary precautions.`,
      medium: `Weather warning for ${location}. Consider protective measures for your crops.`,
      high: `Severe weather alert for ${location}. Take immediate action to protect your crops.`,
      severe: `Critical weather emergency in ${location}. Implement emergency crop protection measures.`
    };

    await this.createNotification({
      userId,
      title: `Weather Alert - ${weatherType}`,
      message: messages[riskLevel],
      type: 'weather_alert',
      priority: priorityMap[riskLevel],
      actionUrl: '/farm-map',
      metadata: {
        weather_type: weatherType,
        location,
        risk_level: riskLevel
      },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    });
  }

  // Create policy expiry reminder
  static async createPolicyExpiryReminder(
    userId: string,
    policyName: string,
    policyId: string,
    daysRemaining: number
  ): Promise<void> {
    const priority = daysRemaining <= 7 ? 'high' : daysRemaining <= 30 ? 'medium' : 'low';
    
    await this.createNotification({
      userId,
      title: 'Policy Expiring Soon',
      message: `Your ${policyName} policy will expire in ${daysRemaining} days. Renew now to maintain coverage.`,
      type: 'policy_expiry',
      priority: priority as 'low' | 'medium' | 'high',
      actionUrl: `/policies/${policyId}`,
      metadata: {
        policy_id: policyId,
        days_remaining: daysRemaining
      },
      expiresAt: new Date(Date.now() + daysRemaining * 24 * 60 * 60 * 1000).toISOString()
    });
  }

  // Create payment due reminder
  static async createPaymentDueReminder(
    userId: string,
    amount: number,
    dueDate: string,
    policyId: string
  ): Promise<void> {
    const dueDateObj = new Date(dueDate);
    const daysUntilDue = Math.ceil((dueDateObj.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    const priority = daysUntilDue <= 1 ? 'urgent' : daysUntilDue <= 7 ? 'high' : 'medium';
    
    await this.createNotification({
      userId,
      title: 'Premium Payment Due',
      message: `Your premium payment of ₹${amount.toLocaleString()} is due ${daysUntilDue <= 0 ? 'today' : `in ${daysUntilDue} days`}.`,
      type: 'payment_due',
      priority: priority as 'medium' | 'high' | 'urgent',
      actionUrl: `/payments/${policyId}`,
      metadata: {
        amount,
        due_date: dueDate,
        policy_id: policyId
      },
      expiresAt: new Date(dueDateObj.getTime() + 24 * 60 * 60 * 1000).toISOString() // 1 day after due date
    });
  }
}
