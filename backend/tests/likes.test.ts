import request from 'supertest';
import { createApp } from '../src/app';
import { createPost, signupUser } from './helpers';

const app = createApp();

describe('POST /api/posts/:id/like', () => {
  it('requires authentication', async () => {
    const owner = await signupUser(app);
    const post = await createPost(app, owner.accessToken);

    const res = await request(app).post(`/api/posts/${post.id}/like`);
    expect(res.status).toBe(401);
  });

  it('toggles a like on and off', async () => {
    const owner = await signupUser(app, { username: 'owner1' });
    const liker = await signupUser(app, { username: 'liker1' });
    const post = await createPost(app, owner.accessToken);

    const likeRes = await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set('Authorization', `Bearer ${liker.accessToken}`);

    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data).toEqual({ liked: true, likeCount: 1 });

    const unlikeRes = await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set('Authorization', `Bearer ${liker.accessToken}`);

    expect(unlikeRes.status).toBe(200);
    expect(unlikeRes.body.data).toEqual({ liked: false, likeCount: 0 });
  });

  it('allows a user to like their own post', async () => {
    const owner = await signupUser(app, { username: 'owner2' });
    const post = await createPost(app, owner.accessToken);

    const res = await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set('Authorization', `Bearer ${owner.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ liked: true, likeCount: 1 });
  });

  it('returns 404 for a non-existent post', async () => {
    const user = await signupUser(app);
    const fakeId = '64b64b64b64b64b64b64b64b';

    const res = await request(app)
      .post(`/api/posts/${fakeId}/like`)
      .set('Authorization', `Bearer ${user.accessToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('POST_NOT_FOUND');
  });

  it('is reflected in the feed via likeCount and likedByMe', async () => {
    const owner = await signupUser(app, { username: 'owner3' });
    const liker = await signupUser(app, { username: 'liker3' });
    const post = await createPost(app, owner.accessToken);

    await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set('Authorization', `Bearer ${liker.accessToken}`);

    const feedAsLiker = await request(app)
      .get('/api/posts')
      .set('Authorization', `Bearer ${liker.accessToken}`);
    const feedAsOwner = await request(app)
      .get('/api/posts')
      .set('Authorization', `Bearer ${owner.accessToken}`);

    const postInLikerFeed = feedAsLiker.body.data.posts.find((p: { id: string }) => p.id === post.id);
    const postInOwnerFeed = feedAsOwner.body.data.posts.find((p: { id: string }) => p.id === post.id);

    expect(postInLikerFeed).toMatchObject({ likeCount: 1, likedByMe: true });
    expect(postInOwnerFeed).toMatchObject({ likeCount: 1, likedByMe: false });
  });
});
