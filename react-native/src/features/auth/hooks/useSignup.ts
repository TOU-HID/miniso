import { useMutation } from '@tanstack/react-query';
import * as authApi from '@/features/auth/api/authApi';

// Deliberately does NOT authenticate the client on success (unlike useLogin) — signing up
// should land the user on the login screen to sign in explicitly, not skip straight into
// the app. The backend still returns a full session, same as login; it's just unused here.
export function useSignup() {
  return useMutation({
    mutationFn: authApi.signup,
  });
}
