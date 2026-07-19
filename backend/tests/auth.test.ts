import request from 'supertest';
import { createApp } from '@/app';
import { signupUser } from './helpers';

const app = createApp();

describe('POST /api/auth/signup', () => {
  it('creates a user and returns an access + refresh token pair', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toMatchObject({ username: 'alice', email: 'alice@example.com' });
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(typeof res.body.data.refreshToken).toBe('string');
  });

  it('rejects a duplicate username or email with 409', async () => {
    await signupUser(app, { username: 'bob', email: 'bob@example.com' });

    const res = await request(app).post('/api/auth/signup').send({
      username: 'bob',
      email: 'someoneelse@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('USER_EXISTS');
  });

  it('rejects a short password with a validation error', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      username: 'shortpw',
      email: 'shortpw@example.com',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials', async () => {
    await signupUser(app, { username: 'carol', email: 'carol@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'carol@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(typeof res.body.data.refreshToken).toBe('string');
  });

  it('rejects an incorrect password with 401', async () => {
    await signupUser(app, { username: 'dave', email: 'dave@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'dave@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(res.body.error.message).toBe('Invalid email or password');
  });

  it('rejects an unregistered email with the same message as a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody-signed-up-with-this@example.com', password: 'whatever123' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(res.body.error.message).toBe('Invalid email or password');
  });

  // A malformed (not even email-shaped) address must fail the same way as a wrong
  // password/unregistered email — not a separate VALIDATION_ERROR from the schema layer,
  // which would reveal that the format check happens before the credentials are checked.
  it('rejects a malformed email with the same 401/message, not a validation error', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: 'whatever123' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(res.body.error.message).toBe('Invalid email or password');
  });
});

describe('POST /api/auth/refresh — rotation and reuse detection', () => {
  it('rotates the refresh token on use, and rejects the old one afterward', async () => {
    const signedUp = await signupUser(app);

    const firstRefresh = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: signedUp.refreshToken });

    expect(firstRefresh.status).toBe(200);
    const newRefreshToken = firstRefresh.body.data.refreshToken;
    expect(newRefreshToken).not.toBe(signedUp.refreshToken);

    // Re-presenting the original (now-rotated) token must fail.
    const reuseAttempt = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: signedUp.refreshToken });

    expect(reuseAttempt.status).toBe(401);
    expect(reuseAttempt.body.error.code).toBe('REFRESH_TOKEN_REUSED');
  });

  it('revokes every session for the user once reuse is detected, including the latest rotated token', async () => {
    const signedUp = await signupUser(app);

    const rotated = await request(app).post('/api/auth/refresh').send({ refreshToken: signedUp.refreshToken });
    const latestRefreshToken = rotated.body.data.refreshToken;

    // Trigger reuse detection by replaying the original token again.
    await request(app).post('/api/auth/refresh').send({ refreshToken: signedUp.refreshToken });

    // The legitimately-rotated latest token should now be dead too — every session was killed.
    const afterReuse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: latestRefreshToken });

    expect(afterReuse.status).toBe(401);
  });

  it('rejects a garbage refresh token', async () => {
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken: 'not-a-real-token' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
  });
});

describe('POST /api/auth/logout', () => {
  it('revokes the refresh token so it can no longer be used', async () => {
    const signedUp = await signupUser(app);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${signedUp.accessToken}`)
      .send({ refreshToken: signedUp.refreshToken });

    expect(logoutRes.status).toBe(200);

    const refreshAfterLogout = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: signedUp.refreshToken });

    expect(refreshAfterLogout.status).toBe(401);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/auth/logout').send({ refreshToken: 'irrelevant' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/push-token', () => {
  it('requires authentication', async () => {
    const res = await request(app).post('/api/auth/push-token').send({ fcmToken: 'abc' });
    expect(res.status).toBe(401);
  });

  it('registers the device token for the authenticated user', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .post('/api/auth/push-token')
      .set('Authorization', `Bearer ${signedUp.accessToken}`)
      .send({ fcmToken: 'some-fcm-token' });

    expect(res.status).toBe(200);
    expect(res.body.data.registered).toBe(true);
  });
});
