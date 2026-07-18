import { useMutation } from '@tanstack/react-query';
import * as authApi from '../api/authApi';
import { useAuthStore } from '../store/authStore';
import { saveSession } from '../store/secureStorage';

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
