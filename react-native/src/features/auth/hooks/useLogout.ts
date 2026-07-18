import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as authApi from '@/features/auth/api/authApi';
import { useAuthStore } from '@/features/auth/store/authStore';
import { clearTokens } from '@/features/auth/store/secureStorage';

export function useLogout() {
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = useAuthStore.getState().refreshToken;
      if (refreshToken) {
        // Best-effort — a network error here must never trap the user in a logged-in UI
        // with no valid session (section 6.6).
        await authApi.logout(refreshToken).catch(() => undefined);
      }
    },
    onSettled: async () => {
      clearSession();
      await clearTokens();
      queryClient.clear();
    },
  });
}
