import { apiClient } from '../../../shared/api/client';

export async function registerPushToken(fcmToken: string): Promise<void> {
  await apiClient.post('/auth/push-token', { fcmToken });
}
