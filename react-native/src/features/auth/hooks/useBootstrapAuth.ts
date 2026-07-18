import { useEffect } from 'react';
import { refreshAccessToken } from '@/shared/api/client';
import { useAuthStore } from '@/features/auth/store/authStore';
import { clearTokens, loadSession } from '@/features/auth/store/secureStorage';

// Section 6.7 — on cold app start, restore whatever session was persisted, then validate/
// rotate it with a silent refresh before the app shows any authenticated screen. A stored
// access token could easily be stale (15 min lifetime), so trusting it without this check
// would let a logged-out-looking flash or a doomed first request slip through.
export function useBootstrapAuth(): void {
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const session = await loadSession();

      if (!session) {
        useAuthStore.getState().setBootstrapping(false);
        return;
      }

      useAuthStore.getState().setSession(session);

      try {
        await refreshAccessToken();
      } catch {
        useAuthStore.getState().clearSession();
        await clearTokens();
      } finally {
        if (!cancelled) {
          useAuthStore.getState().setBootstrapping(false);
        }
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);
}
