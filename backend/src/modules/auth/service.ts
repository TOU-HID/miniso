import bcrypt from 'bcrypt';
import { User, IUser } from '@/models/User';
import { RefreshToken } from '@/models/RefreshToken';
import { ApiError } from '@/utils/ApiError';
import {
  generateRefreshToken,
  hashToken,
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
} from '@/modules/auth/tokens';
import { SignupInput, LoginInput } from '@/modules/auth/schema';

const BCRYPT_ROUNDS = 12;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface PublicUser {
  id: string;
  username: string;
  email: string;
}

export function toPublicUser(user: IUser): PublicUser {
  return { id: user.id, username: user.username, email: user.email };
}

async function issueTokenPair(userId: string): Promise<TokenPair> {
  const accessToken = signAccessToken(userId);
  const rawRefreshToken = generateRefreshToken();

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(rawRefreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });

  return { accessToken, refreshToken: rawRefreshToken };
}

export async function signup(input: SignupInput): Promise<{ user: PublicUser } & TokenPair> {
  const existing = await User.findOne({ $or: [{ email: input.email }, { username: input.username }] });
  if (existing) {
    throw ApiError.conflict('Username or email is already in use', 'USER_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await User.create({ username: input.username, email: input.email, passwordHash });
  const tokens = await issueTokenPair(user.id);

  return { user: toPublicUser(user), ...tokens };
}

export async function login(input: LoginInput): Promise<{ user: PublicUser } & TokenPair> {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const tokens = await issueTokenPair(user.id);
  return { user: toPublicUser(user), ...tokens };
}

async function revokeAllTokensForUser(userId: string): Promise<void> {
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
}

export async function refresh(rawRefreshToken: string): Promise<TokenPair> {
  const tokenHash = hashToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing) {
    throw ApiError.unauthorized('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  if (existing.revokedAt) {
    // A revoked (already-rotated) token being presented again is a strong signal of theft —
    // kill every session for this user rather than just rejecting this one request.
    await revokeAllTokensForUser(existing.user.toString());
    throw ApiError.unauthorized('Refresh token reuse detected — all sessions revoked', 'REFRESH_TOKEN_REUSED');
  }

  if (existing.expiresAt.getTime() < Date.now()) {
    throw ApiError.unauthorized('Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
  }

  const userId = existing.user.toString();
  const newTokens = await issueTokenPair(userId);

  existing.revokedAt = new Date();
  existing.replacedByHash = hashToken(newTokens.refreshToken);
  await existing.save();

  return newTokens;
}

export async function logout(rawRefreshToken: string): Promise<void> {
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshToken.updateOne({ tokenHash, revokedAt: null }, { revokedAt: new Date() });
}

export async function registerPushToken(userId: string, fcmToken: string): Promise<void> {
  await User.findByIdAndUpdate(userId, { fcmToken });
}
