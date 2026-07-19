import { deleteItem, getItem, setItem } from '@/shared/storage/kvStorage';
import { AuthSession, TokenPair, User } from '@/features/auth/types';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'authUser';

export async function saveTokens(tokens: TokenPair): Promise<void> {
  await Promise.all([setItem(ACCESS_TOKEN_KEY, tokens.accessToken), setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)]);
}

export async function saveSession(session: AuthSession): Promise<void> {
  await Promise.all([saveTokens(session), setItem(USER_KEY, JSON.stringify(session.user))]);
}

export async function loadSession(): Promise<AuthSession | null> {
  const [accessToken, refreshToken, userJson] = await Promise.all([
    getItem(ACCESS_TOKEN_KEY),
    getItem(REFRESH_TOKEN_KEY),
    getItem(USER_KEY),
  ]);

  if (!accessToken || !refreshToken || !userJson) {
    return null;
  }

  const user = JSON.parse(userJson) as User;
  return { accessToken, refreshToken, user };
}

export async function clearTokens(): Promise<void> {
  await Promise.all([deleteItem(ACCESS_TOKEN_KEY), deleteItem(REFRESH_TOKEN_KEY), deleteItem(USER_KEY)]);
}
