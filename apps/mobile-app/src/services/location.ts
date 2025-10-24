import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

const GPS_UPDATE_INTERVAL = Number(process.env.GPS_UPDATE_INTERVAL_MS) || 30000;
const BACKGROUND_TASK_NAME = 'gps-tracker';

/**
 * Establish location tracking service to support real-time route progress monitoring.
 * Best for: Background GPS updates with minimal battery drain.
 */

// Define background task for GPS tracking
TaskManager.defineTask(BACKGROUND_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('[GPS] Background task error:', error);
    return;
  }
  if (data) {
    const { locations } = data as any;
    const location = locations[0];

    // TODO: Send location update to backend
    console.log('[GPS] Background location update:', location.coords);
  }
});

export const locationService = {
  /**
   * Establish foreground location tracking to support active route monitoring.
   * Best for: Real-time driver position updates during route execution.
   */
  async startForegroundTracking(routeId: string, callback: (location: Location.LocationObject) => void) {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    return Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: GPS_UPDATE_INTERVAL,
        distanceInterval: 100, // Update every 100 meters
      },
      callback,
    );
  },

  /**
   * Establish background location tracking to support continuous monitoring.
   * Best for: Battery-efficient tracking when app is backgrounded.
   */
  async startBackgroundTracking(routeId: string) {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== 'granted') {
      throw new Error('Foreground location permission not granted');
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== 'granted') {
      throw new Error('Background location permission not granted');
    }

    await Location.startLocationUpdatesAsync(BACKGROUND_TASK_NAME, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: GPS_UPDATE_INTERVAL,
      distanceInterval: 100,
      foregroundService: {
        notificationTitle: 'DSP Command Active',
        notificationBody: 'Tracking your route progress',
        notificationColor: '#2563eb',
      },
    });

    console.log('[GPS] Background tracking started for route:', routeId);
  },

  /**
   * Establish location tracking stop to support battery conservation.
   * Best for: Stopping GPS updates when route is completed or app closed.
   */
  async stopBackgroundTracking() {
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_TASK_NAME);
    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_TASK_NAME);
      console.log('[GPS] Background tracking stopped');
    }
  },

  /**
   * Establish current location query to support one-time position retrieval.
   * Best for: Initial route start location or manual position refresh.
   */
  async getCurrentLocation(): Promise<Location.LocationObject> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    return Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
  },
};
