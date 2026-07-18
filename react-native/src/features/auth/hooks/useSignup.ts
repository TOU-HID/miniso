import { useMutation } from '@tanstack/react-query';
import * as authApi from '../api/authApi';
import { useAuthStore } from '../store/authStore';
import { saveSession } from '../store/secureStorage';

export function useSignup() {
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: authApi.signup,
    onSuccess: async (session) => {
      setSession(session);
      await saveSession(session);
    },
  });
}
