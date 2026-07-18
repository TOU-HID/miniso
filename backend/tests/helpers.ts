import request from 'supertest';
import { Express } from 'express';

export interface SignedUpUser {
  accessToken: string;
  refreshToken: string;
  user: { id: string; username: string; email: string };
}

export async function signupUser(
  app: Express,
  overrides: Partial<{ username: string; email: string; password: string }> = {}
): Promise<SignedUpUser> {
  const suffix = Math.random().toString(36).slice(2, 8);
  const payload = {
    username: overrides.username ?? `user_${suffix}`,
    email: overrides.email ?? `user_${suffix}@example.com`,
    password: overrides.password ?? 'password123',
  };

  const res = await request(app).post('/api/auth/signup').send(payload);
  if (res.status !== 201) {
    throw new Error(`signup failed in test helper: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.data;
}

export async function createPost(app: Express, accessToken: string, content = 'a post'): Promise<{ id: string }> {
  const res = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ content });
  if (res.status !== 201) {
    throw new Error(`createPost failed in test helper: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.data;
}
