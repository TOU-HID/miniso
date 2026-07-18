# Mini Social

A lightweight social feed app: sign up, post text updates, like and comment on other people's posts, and get a push notification when someone interacts with yours.

The project has two parts, in this one repo:

```
.
├── backend/        Node.js + Express + TypeScript API (MongoDB, JWT auth, FCM push)
└── react-native/   Expo (React Native + TypeScript) mobile app — Android-focused
```

Each has its own detailed README — this one is the entry point that gets you from a fresh clone to both pieces running locally. For the full API reference, see [`backend/README.md`](backend/README.md). For the mobile app's architecture and Android build/signing steps, see [`react-native/README.md`](react-native/README.md).

## Prerequisites

Install these before you start:

- **Node.js 20+** and npm (both projects use it; no other package manager is set up)
- **Git**
- A **MongoDB Atlas** account (free M0 tier is enough) — the backend needs a connection string. [MongoDB local also works](https://www.mongodb.com/docs/manual/installation/) if you'd rather run it yourself.
- **Android Studio**, with an Android Virtual Device (emulator) set up — for running the mobile app. The project targets Android only (see [Notifications](#notifications-are-android-only) below for why).
- A **Firebase project** with Cloud Messaging enabled — only needed if you want to test push notifications; the backend and app both run fine without it.

You do **not** need an Expo/EAS account — the mobile app is built and run entirely locally (no cloud build service involved).

## 1. Clone the repo

```
git clone git@github.com:TOU-HID/miniso.git
cd miniso
```

(Use the HTTPS URL instead if you haven't got SSH keys set up with GitHub: `git clone https://github.com/TOU-HID/miniso.git`.)

## 2. Set up the backend

```
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:

| Variable                                                                 | Required | Where to get it                                                                                                                                                                                                   |
| ------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`                                                            | Yes      | MongoDB Atlas → your cluster → **Connect** → **Drivers** → copy the connection string, and swap in your own username/password                                                                                     |
| `JWT_ACCESS_SECRET`                                                      | Yes      | Any long random string — e.g. `openssl rand -hex 32`                                                                                                                                                              |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | No       | Firebase Console → Project Settings → Service Accounts → **Generate new private key**. Skip this if you don't need push notifications — the server boots fine without it, notification sends just silently no-op. |

`PORT` and `CORS_ORIGIN` already have sensible defaults for local dev — leave them as-is.

Start it:

```
npm run dev
```

You should see `Server listening on port 4000 [development]`. Confirm it's up:

```
curl http://localhost:4000/health
# {"success":true,"data":{"status":"ok"}}
```

Full API reference, auth model, and available scripts: [`backend/README.md`](backend/README.md).

## 3. Set up the mobile app

```
cd react-native
npm install
```

**Point it at your backend.** Open `src/shared/constants/config.ts` — by default this repo has `DEPLOYED_API_URL` set to the original author's own Render deployment, which always wins over the local address. For local development against the backend you just started, either clear `DEPLOYED_API_URL` to an empty string or comment it out, so it falls back to `LOCAL_API_URL`:

```ts
const DEPLOYED_API_URL = ''; // was pointing at someone else's deployed backend
```

`LOCAL_API_URL` uses `localhost` on iOS, and on Android points at `HOST_LAN_IP` — your host machine's actual LAN IP (not `localhost`, which the Android emulator can't resolve to your machine). This works for both the emulator and a real physical device on the same WiFi network. Update `HOST_LAN_IP` in that file to match your machine (`ipconfig getifaddr en0` on macOS).

**Firebase config (only if testing push notifications):** place `google-services.json` (from your Firebase Android app registration) in this `react-native/` folder. Not needed otherwise.

**Generate the native Android project and run:**

```
npx expo prebuild
npx expo run:android
```

This builds the app and launches it on whichever Android emulator/device is running (start one first in Android Studio's Device Manager, or `emulator -avd <name>` from the terminal). First build takes a few minutes; Metro (the JS bundler) stays attached afterward for hot reload.

Full architecture notes, the Android release-signing steps, and notification-testing instructions: [`react-native/README.md`](react-native/README.md).

## Running both together

Once both are set up, day-to-day it's just:

```
# terminal 1
cd backend && npm run dev

# terminal 2
cd react-native && npx expo run:android
```

Sign up a new account in the app, create a post, and confirm it shows up in the feed — that confirms the mobile app is talking to your backend correctly.

## Notifications are Android-only

This isn't an oversight — real push delivery to iOS requires a paid Apple Developer Program membership (for the APNs key), which this project doesn't have. Everything else (auth, feed, posts, likes, comments) works identically on both platforms; only the push notification pipeline is gated to Android.

## Tests

```
cd backend && npm test
```

Runs the full Jest suite against an in-memory MongoDB — no `.env`, Atlas, or Firebase credentials needed. The mobile app doesn't have an automated test suite; verification there is manual (see the notification-testing steps in `react-native/README.md`).

## Deploying

The backend is set up to deploy to [Render](https://render.com) (or any Node host) — set **Root Directory** to `backend`, **Build Command** to `npm install --include=dev && npm run build`, and **Start Command** to `npm start`, plus the same environment variables from your `.env` (with `NODE_ENV=production`). The mobile app has no cloud build step — release APKs are built locally via `cd react-native/android && ./gradlew assembleRelease`, detailed in `react-native/README.md`.
