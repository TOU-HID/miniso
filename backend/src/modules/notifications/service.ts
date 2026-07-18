import { getFirebaseApp } from '../../config/firebase';
import { User } from '../../models/User';

export type NotificationType = 'like' | 'comment';

interface NotifyPostActivityParams {
  postId: string;
  postAuthorId: string;
  actingUserId: string;
  type: NotificationType;
}

// Fire-and-forget: never throws, so a push failure can never fail the like/comment API response.
export async function notifyPostActivity(params: NotifyPostActivityParams): Promise<void> {
  const { postId, postAuthorId, actingUserId, type } = params;

  if (postAuthorId === actingUserId) {
    return;
  }

  const app = getFirebaseApp();
  if (!app) {
    return;
  }

  try {
    const [author, actor] = await Promise.all([User.findById(postAuthorId), User.findById(actingUserId)]);

    if (!author?.fcmToken) {
      return;
    }

    const actorName = actor?.username ?? 'Someone';
    const body = type === 'like' ? `${actorName} liked your post` : `${actorName} commented on your post`;

    // Data-only payload (no top-level "notification" block) — display is entirely the client's
    // responsibility (expo-notifications on Android). See plan.md section 7.5 / 8.
    //
    // android.priority: 'high' is required here — without it, a data-only message defaults to
    // NORMAL priority on Android, which the OS can delay arbitrarily (minutes to indefinitely)
    // under Doze/App Standby. FCM still reports success (it accepted the message into its own
    // queue), so this failure mode is silent unless you specifically watch for delivery.
    await app.messaging().send({
      token: author.fcmToken,
      data: { title: 'Mini Social', body, postId, type },
      android: { priority: 'high' },
    });
  } catch (err) {
    console.error('Failed to send push notification:', err);
  }
}
