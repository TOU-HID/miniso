import { useMutation } from '@tanstack/react-query';
import * as authApi from '@/features/auth/api/authApi';
import { useAuthStore } from '@/features/auth/store/authStore';
import { saveSession } from '@/features/auth/store/secureStorage';

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: async (session) => {
      setSession(session);
      await saveSession(session);
    },
  });
}
