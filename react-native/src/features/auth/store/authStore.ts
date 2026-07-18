import { create } from 'zustand';
import { AuthSession, TokenPair, User } from '@/features/auth/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  /** True until the app-launch silent-refresh attempt (section 6.7) has resolved. */
  isBootstrapping: boolean;
  setSession: (session: AuthSession) => void;
  updateTokens: (tokens: TokenPair) => void;
  clearSession: () => void;
  setBootstrapping: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isBootstrapping: true,
  setSession: (session) =>
    set({ user: session.user, accessToken: session.accessToken, refreshToken: session.refreshToken }),
  updateTokens: (tokens) => set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }),
  clearSession: () => set({ user: null, accessToken: null, refreshToken: null }),
  setBootstrapping: (value) => set({ isBootstrapping: value }),
}));

export const useIsAuthenticated = (): boolean =>
  useAuthStore((state) => Boolean(state.accessToken && state.user));
