import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { NOTIFICATION_CHANNEL_ID } from '@/shared/constants/config';

// expo-notifications does NOT auto-display a data-only remote message (no top-level
// "notification" block) — it only delivers the raw data. This task is what actually shows
// it, and — per Expo's docs — is the ONE handler that covers foreground, background, AND
// terminated-app states uniformly (unlike a plain addNotificationReceivedListener, which
// only fires while JS is already running). Must be defined at module scope in a file
// required early (index.ts), per Expo's requirement — see plan.md section 7.5.
export const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-NOTIFICATION-TASK';

interface PushData {
  title?: string;
  body?: string;
  postId?: string;
  type?: string;
}

// Confirmed via live device testing (dumping the actual task payload): on Android, the FCM
// `data` fields the backend sends (title, body, postId, type) arrive as top-level keys on
// this object directly. A `dataString` key is also present but is NOT a JSON-encoded copy
// of the payload (it was observed equal to a single field's value, not the whole object) —
// ignore it. An earlier version of this function assumed dataString needed JSON.parse-ing,
// which threw on this plain-string value and silently dropped every notification.
function extractPushData(raw: unknown): PushData {
  if (!raw || typeof raw !== 'object') return {};
  const record = raw as Record<string, unknown>;

  if (typeof record.title === 'string' && typeof record.body === 'string') {
    return record as PushData;
  }

  return {};
}

// Guards against the same push being displayed twice in one JS session. This can happen
// when Metro's Fast Refresh re-runs registerBackgroundNotificationTask() below without a
// full app process kill — expo-task-manager doesn't always cleanly replace the previous
// native registration, so the task ends up firing (and scheduling a local notification)
// twice per incoming message for the rest of that session. A fresh install/cold launch
// doesn't hit this; only long-running dev sessions with repeated reloads do. Keyed on
// content, not a message id, since Android's raw FCM payload here only reliably exposes
// title/body/postId/type (see extractPushData).
const RECENT_DEDUPE_WINDOW_MS = 5000;
const recentlyShown = new Map<string, number>();

function isDuplicate(push: PushData): boolean {
  const key = `${push.postId ?? ''}:${push.type ?? ''}:${push.body ?? ''}`;
  const now = Date.now();
  const last = recentlyShown.get(key);
  recentlyShown.set(key, now);
  for (const [k, t] of recentlyShown) {
    if (now - t > RECENT_DEDUPE_WINDOW_MS) recentlyShown.delete(k);
  }
  return last !== undefined && now - last < RECENT_DEDUPE_WINDOW_MS;
}

if (Platform.OS === 'android') {
  TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error }) => {
    if (error) {
      console.warn('Background notification task error:', error);
      return;
    }

    // NotificationTaskPayload is either a NotificationResponse (user tapped) or the raw
    // { notification, data } shape (message received) — only the latter needs display.
    if (!data || typeof data !== 'object' || 'actionIdentifier' in data) {
      return;
    }

    const push = extractPushData((data as { data?: unknown }).data);
    if (!push.title || !push.body) return;
    if (isDuplicate(push)) return;

    await Notifications.scheduleNotificationAsync({
      content: { title: push.title, body: push.body, data: push as Record<string, unknown> },
      trigger: { channelId: NOTIFICATION_CHANNEL_ID },
    });
  });
}

export async function registerBackgroundNotificationTask(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
}
