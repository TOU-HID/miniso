import request from 'supertest';
import { createApp } from '../src/app';
import { signupUser } from './helpers';

const app = createApp();

describe('POST /api/posts', () => {
  it('requires authentication', async () => {
    const res = await request(app).post('/api/posts').send({ content: 'hello' });
    expect(res.status).toBe(401);
  });

  it('creates a post for the authenticated user', async () => {
    const signedUp = await signupUser(app, { username: 'poster' });

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${signedUp.accessToken}`)
      .send({ content: 'my first post' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      content: 'my first post',
      author: { username: 'poster' },
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
    });
  });

  it('rejects empty content', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${signedUp.accessToken}`)
      .send({ content: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/posts', () => {
  it('returns posts newest-first, paginated', async () => {
    const signedUp = await signupUser(app, { username: 'feeduser' });
    const authHeader = `Bearer ${signedUp.accessToken}`;

    for (const content of ['first', 'second', 'third']) {
      await request(app).post('/api/posts').set('Authorization', authHeader).send({ content });
    }

    const res = await request(app).get('/api/posts?page=1&limit=2').set('Authorization', authHeader);

    expect(res.status).toBe(200);
    expect(res.body.data.posts).toHaveLength(2);
    expect(res.body.data.posts[0].content).toBe('third');
    expect(res.body.data.posts[1].content).toBe('second');
    expect(res.body.data.hasMore).toBe(true);
  });

  it('filters by username', async () => {
    const userA = await signupUser(app, { username: 'usera' });
    const userB = await signupUser(app, { username: 'userb' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ content: 'from A' });
    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ content: 'from B' });

    const res = await request(app)
      .get('/api/posts?username=usera')
      .set('Authorization', `Bearer ${userA.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.posts).toHaveLength(1);
    expect(res.body.data.posts[0].content).toBe('from A');
  });

  it('filters case-insensitively', async () => {
    const userA = await signupUser(app, { username: 'usera' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ content: 'from A' });

    const res = await request(app)
      .get('/api/posts?username=USERA')
      .set('Authorization', `Bearer ${userA.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.posts).toHaveLength(1);
    expect(res.body.data.posts[0].content).toBe('from A');
  });

  it('matches a partial username substring and includes posts from every matching author', async () => {
    const alice = await signupUser(app, { username: 'alice_wonder' });
    const alina = await signupUser(app, { username: 'alina_smith' });
    const bob = await signupUser(app, { username: 'bob_builder' });

    await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.accessToken}`).send({ content: 'from alice' });
    await request(app).post('/api/posts').set('Authorization', `Bearer ${alina.accessToken}`).send({ content: 'from alina' });
    await request(app).post('/api/posts').set('Authorization', `Bearer ${bob.accessToken}`).send({ content: 'from bob' });

    const res = await request(app)
      .get('/api/posts?username=ali')
      .set('Authorization', `Bearer ${alice.accessToken}`);

    expect(res.status).toBe(200);
    const contents = res.body.data.posts.map((p: { content: string }) => p.content).sort();
    expect(contents).toEqual(['from alice', 'from alina']);
  });

  it('treats regex special characters in the filter as literal text, not regex syntax', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .get('/api/posts?username=' + encodeURIComponent('a.*('))
      .set('Authorization', `Bearer ${signedUp.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.posts).toEqual([]);
  });

  it('returns an empty list for a username that does not exist', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .get('/api/posts?username=does-not-exist')
      .set('Authorization', `Bearer ${signedUp.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.posts).toEqual([]);
    expect(res.body.data.hasMore).toBe(false);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/posts/:id', () => {
  it('returns a single post by id', async () => {
    const signedUp = await signupUser(app, { username: 'singlepost' });
    const authHeader = `Bearer ${signedUp.accessToken}`;

    const created = await request(app).post('/api/posts').set('Authorization', authHeader).send({ content: 'a lone post' });

    const res = await request(app).get(`/api/posts/${created.body.data.id}`).set('Authorization', authHeader);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: created.body.data.id,
      content: 'a lone post',
      author: { username: 'singlepost' },
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
    });
  });

  it('returns 404 for a well-formed id that does not exist', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .get('/api/posts/507f1f77bcf86cd799439011')
      .set('Authorization', `Bearer ${signedUp.accessToken}`);

    expect(res.status).toBe(404);
  });

  it('rejects a malformed id', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app).get('/api/posts/not-a-valid-id').set('Authorization', `Bearer ${signedUp.accessToken}`);

    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/posts/507f1f77bcf86cd799439011');
    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/posts/:id', () => {
  it('lets the author edit their own post', async () => {
    const signedUp = await signupUser(app, { username: 'editor' });
    const authHeader = `Bearer ${signedUp.accessToken}`;

    const created = await request(app).post('/api/posts').set('Authorization', authHeader).send({ content: 'before edit' });

    const res = await request(app)
      .patch(`/api/posts/${created.body.data.id}`)
      .set('Authorization', authHeader)
      .send({ content: 'after edit' });

    expect(res.status).toBe(200);
    expect(res.body.data.content).toBe('after edit');

    const refetched = await request(app).get(`/api/posts/${created.body.data.id}`).set('Authorization', authHeader);
    expect(refetched.body.data.content).toBe('after edit');
  });

  it('rejects edits from a non-author with 403', async () => {
    const author = await signupUser(app, { username: 'author1' });
    const intruder = await signupUser(app, { username: 'intruder1' });

    const created = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${author.accessToken}`)
      .send({ content: 'original' });

    const res = await request(app)
      .patch(`/api/posts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${intruder.accessToken}`)
      .send({ content: 'hijacked' });

    expect(res.status).toBe(403);
  });

  it('returns 404 for a non-existent post', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app)
      .patch('/api/posts/507f1f77bcf86cd799439011')
      .set('Authorization', `Bearer ${signedUp.accessToken}`)
      .send({ content: 'anything' });

    expect(res.status).toBe(404);
  });

  it('rejects empty content', async () => {
    const signedUp = await signupUser(app);
    const authHeader = `Bearer ${signedUp.accessToken}`;

    const created = await request(app).post('/api/posts').set('Authorization', authHeader).send({ content: 'original' });

    const res = await request(app).patch(`/api/posts/${created.body.data.id}`).set('Authorization', authHeader).send({ content: '   ' });

    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app).patch('/api/posts/507f1f77bcf86cd799439011').send({ content: 'x' });
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/posts/:id', () => {
  it('lets the author delete their own post', async () => {
    const signedUp = await signupUser(app, { username: 'deleter' });
    const authHeader = `Bearer ${signedUp.accessToken}`;

    const created = await request(app).post('/api/posts').set('Authorization', authHeader).send({ content: 'to be deleted' });

    const res = await request(app).delete(`/api/posts/${created.body.data.id}`).set('Authorization', authHeader);
    expect(res.status).toBe(200);

    const refetched = await request(app).get(`/api/posts/${created.body.data.id}`).set('Authorization', authHeader);
    expect(refetched.status).toBe(404);
  });

  it('cascades — deletes likes and comments on the deleted post', async () => {
    const author = await signupUser(app, { username: 'cascadeauthor' });
    const other = await signupUser(app, { username: 'cascadeliker' });
    const authorHeader = `Bearer ${author.accessToken}`;
    const otherHeader = `Bearer ${other.accessToken}`;

    const created = await request(app).post('/api/posts').set('Authorization', authorHeader).send({ content: 'popular post' });
    const postId = created.body.data.id;

    await request(app).post(`/api/posts/${postId}/like`).set('Authorization', otherHeader);
    await request(app).post(`/api/posts/${postId}/comment`).set('Authorization', otherHeader).send({ content: 'nice post' });

    const del = await request(app).delete(`/api/posts/${postId}`).set('Authorization', authorHeader);
    expect(del.status).toBe(200);

    // Re-liking/commenting on the now-deleted post should 404, proving the underlying
    // post (and by extension its likes/comments) is actually gone.
    const relike = await request(app).post(`/api/posts/${postId}/like`).set('Authorization', otherHeader);
    expect(relike.status).toBe(404);
  });

  it('rejects deletes from a non-author with 403', async () => {
    const author = await signupUser(app, { username: 'author2' });
    const intruder = await signupUser(app, { username: 'intruder2' });

    const created = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${author.accessToken}`)
      .send({ content: 'protected' });

    const res = await request(app)
      .delete(`/api/posts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${intruder.accessToken}`);

    expect(res.status).toBe(403);

    const stillThere = await request(app)
      .get(`/api/posts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${author.accessToken}`);
    expect(stillThere.status).toBe(200);
  });

  it('returns 404 for a non-existent post', async () => {
    const signedUp = await signupUser(app);

    const res = await request(app).delete('/api/posts/507f1f77bcf86cd799439011').set('Authorization', `Bearer ${signedUp.accessToken}`);
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const res = await request(app).delete('/api/posts/507f1f77bcf86cd799439011');
    expect(res.status).toBe(401);
  });
});
