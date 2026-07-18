import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { NOTIFICATION_CHANNEL_ID } from '../../../shared/constants/config';

// Every function here is a deliberate no-op on iOS (plan.md section 7.7) — real push
// delivery to iOS needs a paid Apple Developer Program membership (for the APNs key)
// that this project doesn't have, so notification functionality is Android-only by design,
// not an oversight. iOS still gets a Firebase app registration (for GoogleService-Info.plist)
// purely so the native module initializes without crashing; it's just never exercised here.
//
// Uses expo-notifications exclusively (not react-native-firebase + notifee) — it's Expo's
// own officially-maintained library with a proper config plugin for `expo prebuild`, which
// avoids the class of problem hit with notifee (no official plugin, requiring a hand-written
// one just to add a missing native Maven repo). `getDevicePushTokenAsync()` still returns the
// raw native FCM token, so the backend's Firebase Admin SDK integration is unaffected.

function extractTokenString(data: unknown): string | null {
  return typeof data === 'string' ? data : null;
}

// Controls whether/how an incoming notification is presented while the app is foregrounded.
// Without this, foreground pushes are received but not shown.
export function configureForegroundPresentation(): void {
  if (Platform.OS !== 'android') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: 'Post Activity',
    importance: AndroidImportance.HIGH,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const settings = await Notifications.requestPermissionsAsync();
  return settings.granted;
}

export async function getFcmToken(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    // The raw native FCM device token — what the backend's Firebase Admin SDK needs to
    // call .send() directly (plan.md section 7.3), not an Expo push-service token.
    const token = await Notifications.getDevicePushTokenAsync();
    return extractTokenString(token.data);
  } catch (err) {
    console.warn('Failed to get FCM token:', err);
    return null;
  }
}

export function subscribeToTokenRefresh(onRefresh: (token: string) => void): () => void {
  if (Platform.OS !== 'android') return () => undefined;

  const subscription = Notifications.addPushTokenListener((token) => {
    const value = extractTokenString(token.data);
    if (value) onRefresh(value);
  });

  return () => subscription.remove();
}

// Fires whenever a notification arrives while the app is running (foreground) — mainly
// useful for reacting in-app (e.g. refetching the feed); display itself is handled
// automatically by the OS/native module, governed by configureForegroundPresentation above.
export function subscribeToReceivedNotifications(onReceive: (data: Record<string, unknown>) => void): () => void {
  if (Platform.OS !== 'android') return () => undefined;

  const subscription = Notifications.addNotificationReceivedListener((event) => {
    onReceive(event.request.content.data ?? {});
  });

  return () => subscription.remove();
}

// Fires when the user taps a notification, whether the app was foregrounded, backgrounded,
// or launched fresh from a killed state by the tap.
export function subscribeToNotificationResponses(onPress: (data: Record<string, unknown>) => void): () => void {
  if (Platform.OS !== 'android') return () => undefined;

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    onPress(response.notification.request.content.data ?? {});
  });

  return () => subscription.remove();
}

// Covers the cold-start case: the app was fully killed and this launch was caused by
// tapping a notification — subscribeToNotificationResponses' listener alone misses this,
// since nothing is subscribed yet at the moment the tap actually happened.
export async function getLastNotificationResponseData(): Promise<Record<string, unknown> | null> {
  if (Platform.OS !== 'android') return null;
  const response = await Notifications.getLastNotificationResponseAsync();
  return response?.notification.request.content.data ?? null;
}
