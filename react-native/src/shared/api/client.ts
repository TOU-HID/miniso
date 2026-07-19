import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/shared/constants/config';
import { useAuthStore } from '@/features/auth/store/authStore';
import { saveTokens, clearTokens } from '@/features/auth/store/secureStorage';
import { TokenPair } from '@/features/auth/types';
import { ApiErrorBody, ApiSuccess } from '@/shared/api/types';

export const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

// Attach the current access token to every outgoing request.
apiClient.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

// Section 6.5: a single shared in-flight refresh call. If several requests 401 at once
// (e.g. the feed firing multiple queries right as the access token expires), only the
// first triggers POST /auth/refresh — the rest await this same promise instead of each
// starting their own, which would race against the single-use refresh token.
let refreshPromise: Promise<TokenPair> | null = null;

// Exported so the app-launch silent-refresh bootstrap (section 6.7) can reuse the exact
// same refresh call rather than duplicating it.
export async function refreshAccessToken(): Promise<TokenPair> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  // Deliberately uses plain axios, not apiClient — going through apiClient here would
  // re-enter this same response interceptor on a 401 and recurse.
  const response = await axios.post<ApiSuccess<TokenPair>>(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  const tokens = response.data.data;

  useAuthStore.getState().updateTokens(tokens);
  await saveTokens(tokens);

  return tokens;
}

function getSharedRefreshPromise(): Promise<TokenPair> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function handleSessionExpired(): Promise<void> {
  useAuthStore.getState().clearSession();
  await clearTokens();
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const isRefreshCall = originalRequest?.url?.includes('/auth/refresh');
    // A 401 here means "wrong credentials," not "session expired" — there's no session to
    // refresh yet (the user isn't logged in), so attempting one throws its own generic
    // "no refresh token" error and masks login's real response (e.g. "Invalid email or
    // password") behind it.
    const isLoginCall = originalRequest?.url?.includes('/auth/login');

    if (status !== 401 || !originalRequest || originalRequest._retried || isLoginCall) {
      return Promise.reject(error);
    }

    if (isRefreshCall) {
      // The refresh call itself failed (expired/revoked/reused refresh token) — no point retrying.
      await handleSessionExpired();
      return Promise.reject(error);
    }

    originalRequest._retried = true;

    try {
      const tokens = await getSharedRefreshPromise();
      originalRequest.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
      return apiClient(originalRequest);
    } catch (refreshError) {
      await handleSessionExpired();
      return Promise.reject(refreshError);
    }
  }
);
