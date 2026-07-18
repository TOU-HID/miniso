import request from 'supertest';
import { createApp } from '../src/app';
import { createPost, signupUser } from './helpers';

const app = createApp();

describe('POST /api/posts/:id/comment', () => {
  it('requires authentication', async () => {
    const owner = await signupUser(app);
    const post = await createPost(app, owner.accessToken);

    const res = await request(app).post(`/api/posts/${post.id}/comment`).send({ content: 'nice post' });
    expect(res.status).toBe(401);
  });

  it('adds a comment to a post', async () => {
    const owner = await signupUser(app, { username: 'commentowner1' });
    const commenter = await signupUser(app, { username: 'commenter1' });
    const post = await createPost(app, owner.accessToken);

    const res = await request(app)
      .post(`/api/posts/${post.id}/comment`)
      .set('Authorization', `Bearer ${commenter.accessToken}`)
      .send({ content: 'nice post!' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      content: 'nice post!',
      author: { username: 'commenter1' },
    });
  });

  it('rejects empty content', async () => {
    const owner = await signupUser(app);
    const post = await createPost(app, owner.accessToken);

    const res = await request(app)
      .post(`/api/posts/${post.id}/comment`)
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ content: '' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 for a non-existent post', async () => {
    const user = await signupUser(app);
    const fakeId = '64b64b64b64b64b64b64b64b';

    const res = await request(app)
      .post(`/api/posts/${fakeId}/comment`)
      .set('Authorization', `Bearer ${user.accessToken}`)
      .send({ content: 'hello' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('POST_NOT_FOUND');
  });
});

describe('GET /api/posts/:id/comments', () => {
  it('requires authentication', async () => {
    const owner = await signupUser(app);
    const post = await createPost(app, owner.accessToken);

    const res = await request(app).get(`/api/posts/${post.id}/comments`);
    expect(res.status).toBe(401);
  });

  it('returns comments newest-first, paginated', async () => {
    const owner = await signupUser(app, { username: 'commentowner2' });
    const post = await createPost(app, owner.accessToken);
    const authHeader = `Bearer ${owner.accessToken}`;

    for (const content of ['first', 'second', 'third']) {
      await request(app).post(`/api/posts/${post.id}/comment`).set('Authorization', authHeader).send({ content });
    }

    const res = await request(app).get(`/api/posts/${post.id}/comments?page=1&limit=2`).set('Authorization', authHeader);

    expect(res.status).toBe(200);
    expect(res.body.data.comments).toHaveLength(2);
    expect(res.body.data.comments[0].content).toBe('third');
    expect(res.body.data.comments[1].content).toBe('second');
    expect(res.body.data.hasMore).toBe(true);
  });

  it('returns 404 for a non-existent post', async () => {
    const user = await signupUser(app);
    const fakeId = '64b64b64b64b64b64b64b64b';

    const res = await request(app).get(`/api/posts/${fakeId}/comments`).set('Authorization', `Bearer ${user.accessToken}`);
    expect(res.status).toBe(404);
  });

  it('is reflected in the feed via commentCount', async () => {
    const owner = await signupUser(app, { username: 'commentowner3' });
    const post = await createPost(app, owner.accessToken);
    const authHeader = `Bearer ${owner.accessToken}`;

    await request(app).post(`/api/posts/${post.id}/comment`).set('Authorization', authHeader).send({ content: 'a' });
    await request(app).post(`/api/posts/${post.id}/comment`).set('Authorization', authHeader).send({ content: 'b' });

    const feed = await request(app).get('/api/posts').set('Authorization', authHeader);
    const postInFeed = feed.body.data.posts.find((p: { id: string }) => p.id === post.id);

    expect(postInFeed.commentCount).toBe(2);
  });
});
