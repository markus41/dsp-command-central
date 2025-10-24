import * as Notifications from 'expo-notifications';

/**
 * Establish push notification service to support VTO offers and rescue assignments.
 * Best for: Real-time alerts with actionable notifications.
 */

export const notificationService = {
  /**
   * Establish notification scheduling to support VTO offer alerts.
   * Best for: Immediate push notifications when VTO opportunities arise.
   */
  async sendVTONotification(vtoOffer: {
    id: string;
    routeCode: string;
    expiresAt: string;
  }) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🎯 VTO Offer Available',
        body: `Route ${vtoOffer.routeCode} - Expires at ${new Date(vtoOffer.expiresAt).toLocaleTimeString()}`,
        data: {
          type: 'vto_offer',
          offerId: vtoOffer.id,
        },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null, // Immediate notification
    });
  },

  /**
   * Establish rescue assignment notification to support intervention alerts.
   * Best for: Notifying drivers when assigned to rescue another route.
   */
  async sendRescueNotification(rescue: {
    id: string;
    struggleDriverName: string;
    estimatedPackages: number;
  }) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 Rescue Assignment',
        body: `Help ${rescue.struggleDriverName} with ~${rescue.estimatedPackages} packages`,
        data: {
          type: 'rescue_assignment',
          rescueId: rescue.id,
        },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null,
    });
  },

  /**
   * Establish route completion notification to support positive feedback.
   * Best for: Celebrating successful route completion with driver.
   */
  async sendRouteCompletedNotification(routeCode: string) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '✅ Route Completed!',
        body: `Great job completing ${routeCode}`,
        sound: true,
      },
      trigger: null,
    });
  },

  /**
   * Establish notification listener to support in-app navigation.
   * Best for: Handling notification taps to navigate to relevant screens.
   */
  addNotificationResponseListener(callback: (response: Notifications.NotificationResponse) => void) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  },
};
