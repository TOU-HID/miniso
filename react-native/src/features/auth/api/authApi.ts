import { apiClient } from '../../../shared/api/client';
import { ApiSuccess } from '../../../shared/api/types';
import { AuthSession } from '../types';

export interface SignupInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function signup(input: SignupInput): Promise<AuthSession> {
  const res = await apiClient.post<ApiSuccess<AuthSession>>('/auth/signup', input);
  return res.data.data;
}

export async function login(input: LoginInput): Promise<AuthSession> {
  const res = await apiClient.post<ApiSuccess<AuthSession>>('/auth/login', input);
  return res.data.data;
}

export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post('/auth/logout', { refreshToken });
}
