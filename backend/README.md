# Mini Social — Backend

Node.js/Express/TypeScript API for the Mini Social Feed App: authentication, posts, likes, comments, and FCM push notifications.

## Tech stack

- Node.js + Express + TypeScript
- MongoDB (Atlas) + Mongoose
- Zod for request validation
- JWT access tokens (15 min) + rotated, hashed opaque refresh tokens (30 days) — see [Authentication](#authentication) below
- Jest + Supertest + `mongodb-memory-server` for tests (no real database needed to run the suite)

## Setup

1. **Install dependencies**

   ```
   npm install
   ```

2. **Environment variables** — copy `.env.example` to `.env` and fill in:

   ```
   cp .env.example .env
   ```

   | Variable                                                                 | Required            | Notes                                                                                                                                                                                                                                                |
   | ------------------------------------------------------------------------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `MONGODB_URI`                                                            | ✅                  | MongoDB Atlas connection string (Database → Connect → Drivers). Create a free M0 cluster if you don't have one.                                                                                                                                      |
   | `JWT_ACCESS_SECRET`                                                      | ✅                  | Long random string used to sign access tokens.                                                                                                                                                                                                       |
   | `PORT`                                                                   | no (default `4000`) |                                                                                                                                                                                                                                                      |
   | `CORS_ORIGIN`                                                            | no (default `*`)    | Comma-separated allowlist for production.                                                                                                                                                                                                            |
   | `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | no                  | Firebase Admin SDK service account (Project Settings → Service Accounts → Generate new private key). The server boots and works fully without these — like/comment notification sends just silently no-op if unset, they never fail the API request. |

3. **Run the dev server** (auto-restarts on change):
   ```
   npm run dev
   ```
   Server starts on `http://localhost:4000`; `GET /health` returns `{ success: true, data: { status: "ok" } }` once it's up.

## Scripts

| Command             | What it does                                                                  |
| ------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`       | Run the server locally with hot reload (`tsx watch`)                          |
| `npm run build`     | Compile TypeScript to `dist/`                                                 |
| `npm start`         | Run the compiled server (`dist/server.js`)                                    |
| `npm test`          | Run the Jest test suite against an in-memory MongoDB — no `.env`/Atlas needed |
| `npm run typecheck` | Type-check without emitting output                                            |
| `npm run lint`      | Run ESLint                                                                    |

## Authentication

Short-lived **access tokens** (JWT, 15 min) are used for every request; a long-lived **refresh token** (opaque random value, 30 days, hashed at rest) is used only to mint new access tokens and is rotated on every use — a used refresh token becomes invalid immediately. If a refresh token is presented a second time (replay of an already-rotated token), every session for that user is revoked, since that's a strong signal the token was stolen.

All protected routes expect `Authorization: Bearer <accessToken>`.

## API Reference

Every response is wrapped in a consistent envelope:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

### `POST /api/auth/signup`

Create an account.

- Body: `{ "username": string (3-30 chars, alphanumeric/underscore), "email": string, "password": string (min 8 chars) }`
- 201 → `{ user: { id, username, email }, accessToken, refreshToken }`
- 409 `USER_EXISTS` if the username or email is already taken.

### `POST /api/auth/login`

- Body: `{ "email": string, "password": string }`
- 200 → `{ user, accessToken, refreshToken }`
- 401 `INVALID_CREDENTIALS` on bad email/password.

### `POST /api/auth/refresh`

Exchange a refresh token for a new access + refresh pair (rotates the refresh token).

- Body: `{ "refreshToken": string }`
- 200 → `{ accessToken, refreshToken }` (new pair — the old refresh token is now dead)
- 401 `INVALID_REFRESH_TOKEN` / `REFRESH_TOKEN_EXPIRED` / `REFRESH_TOKEN_REUSED`

### `POST /api/auth/logout` 🔒

Revokes the given refresh token.

- Body: `{ "refreshToken": string }`
- 200 → `{ loggedOut: true }`

### `POST /api/auth/push-token` 🔒

Registers/updates the caller's FCM device token (used later for notification delivery).

- Body: `{ "fcmToken": string }`
- 200 → `{ registered: true }`

### `POST /api/posts` 🔒

Create a text post.

- Body: `{ "content": string (1-2000 chars) }`
- 201 → the created post: `{ id, content, author: { id, username }, createdAt, likeCount, commentCount, likedByMe }`

### `GET /api/posts` 🔒

Paginated feed, newest first.

- Query: `page` (default 1), `limit` (default 10, max 50), `username` (optional filter — case-insensitive substring match, e.g. `username=ali` matches `Alice`, `kalia`; returns posts from every matching author)
- 200 → `{ posts: PostDTO[], page, limit, hasMore }`
- An unknown `username` returns an empty `posts` array rather than an error.

### `PATCH /api/posts/:id` 🔒

Edit a post's content. Author-only.

- Body: `{ "content": string (1-2000 chars) }` — same constraints as creating a post
- 200 → the updated post (`PostDTO`, same shape as `POST /api/posts`)
- 403 `NOT_POST_AUTHOR` if the caller isn't the post's author
- 404 `POST_NOT_FOUND`

### `DELETE /api/posts/:id` 🔒

Delete a post. Author-only. Cascades — also deletes every like and comment on the post.

- 200 → `{ id: string }`
- 403 `NOT_POST_AUTHOR` if the caller isn't the post's author
- 404 `POST_NOT_FOUND`

### `POST /api/posts/:id/like` 🔒

Toggle a like on/off for a post. Liking (not unliking) triggers a push notification to the post's author, unless the author is liking their own post.

- 200 → `{ liked: boolean, likeCount: number }`
- 404 `POST_NOT_FOUND`

### `POST /api/posts/:id/comment` 🔒

Add a comment to a post. Triggers a push notification to the post's author, unless the author is commenting on their own post.

- Body: `{ "content": string (1-1000 chars) }`
- 201 → `{ id, content, author: { id, username }, createdAt }`
- 404 `POST_NOT_FOUND`

### `GET /api/posts/:id/comments` 🔒

Paginated comments for a post, newest first (kept separate from `GET /api/posts`.

- Query: `page` (default 1), `limit` (default 20, max 50)
- 200 → `{ comments: CommentDTO[], page, limit, hasMore }`
- 404 `POST_NOT_FOUND`

🔒 = requires `Authorization: Bearer <accessToken>`

## Notifications

`POST /api/posts/:id/like` and `POST /api/posts/:id/comment` both fire a **data-only** FCM message (`{ title, body, postId, type }`, no top-level `notification` block) to the post author's registered device token, skipping self-notifications. Sending is fire-and-forget: it never blocks or fails the API response, and silently no-ops if Firebase isn't configured or the author has no registered token. Display on the client is handled entirely by Notifee — this backend never controls how the notification looks, only what data it carries.

## Tests

```
npm test
```

Spins up an in-memory MongoDB instance per test run (via `mongodb-memory-server`) — no external database, `.env`, or Firebase credentials needed. Covers: the full auth flow including refresh-token rotation and reuse detection; post creation/pagination/filtering; like toggling (including self-likes and the effect on the feed's `likeCount`/`likedByMe`); and comment creation/pagination (including the effect on the feed's `commentCount`). 32 tests total.
