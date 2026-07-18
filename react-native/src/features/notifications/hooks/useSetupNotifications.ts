import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useIsAuthenticated } from '@/features/auth/store/authStore';
import { registerPushToken } from '@/features/notifications/api/notificationsApi';
import {
  configureForegroundPresentation,
  ensureNotificationChannel,
  getFcmToken,
  getLastNotificationResponseData,
  requestNotificationPermission,
  subscribeToNotificationResponses,
  subscribeToReceivedNotifications,
  subscribeToTokenRefresh,
} from '@/features/notifications/services/pushNotifications';
import { navigateToPostDetail } from '@/shared/navigation/navigationRef';

// Like/comment notifications always carry the affected post's id — see
// notifyPostActivity in backend/src/modules/notifications/service.ts for the wire shape.
function extractPostId(data: Record<string, unknown> | null | undefined): string | undefined {
  return data && typeof data.postId === 'string' ? data.postId : undefined;
}

// Runs once the user is authenticated (a device token is only meaningful tied to a user).
// Every step here is a safe no-op on iOS — see pushNotifications.ts / plan.md section 7.7.
// Background/killed-state display is handled natively by expo-notifications — no separate
// entry-point registration needed (unlike the earlier react-native-firebase + notifee setup).
export function useSetupNotifications(): void {
  const isAuthenticated = useIsAuthenticated();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return;

    let unsubscribeTokenRefresh: (() => void) | undefined;
    let unsubscribeResponses: (() => void) | undefined;
    let unsubscribeReceived: (() => void) | undefined;

    async function setup() {
      configureForegroundPresentation();
      await ensureNotificationChannel();

      const granted = await requestNotificationPermission();
      if (!granted) return;

      const token = await getFcmToken();
      if (token) {
        await registerPushToken(token).catch((err) => console.warn('Failed to register push token:', err));
      }

      unsubscribeTokenRefresh = subscribeToTokenRefresh((newToken) => {
        registerPushToken(newToken).catch((err) => console.warn('Failed to re-register push token:', err));
      });

      unsubscribeResponses = subscribeToNotificationResponses((data) => {
        const postId = extractPostId(data);
        if (postId) void navigateToPostDetail(postId);
      });

      // Cold start: the app was launched fresh by tapping a notification, so the live
      // listener above never fires for this particular tap — it wasn't subscribed yet
      // at the moment the tap happened.
      const lastResponseData = await getLastNotificationResponseData();
      const lastPostId = extractPostId(lastResponseData);
      if (lastPostId) void navigateToPostDetail(lastPostId);

      // A like/comment notification arriving while the feed is open means the server-side
      // counts just changed — refresh so the UI doesn't look stale until the user pulls down.
      unsubscribeReceived = subscribeToReceivedNotifications(() => {
        queryClient.invalidateQueries({ queryKey: ['feed'] });
        queryClient.invalidateQueries({ queryKey: ['comments'] });
      });
    }

    void setup();

    return () => {
      unsubscribeTokenRefresh?.();
      unsubscribeResponses?.();
      unsubscribeReceived?.();
    };
  }, [isAuthenticated, queryClient]);
}
