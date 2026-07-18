# Mini Social — Mobile

Expo (React Native) app for the Mini Social Feed App: login/signup, a paginated feed with a username filter, creating posts, liking, commenting, and Android push notifications.

**Status:** All screens and features implemented and typechecked. Android native build is in progress (via local `expo prebuild`, no EAS account); iOS build is next once `GoogleService-Info.plist` is available (see below).

Full design rationale lives in `Doc/plan.md` at the repo root — references below point there.

## Tech stack

- Expo (React Native + TypeScript), built and run **locally** via `expo prebuild` + Android Studio / Xcode — no EAS account (see `Doc/plan.md` section 2/7.2 for why).
- React Navigation (native-stack) — an `AuthStack` (Login/Signup) or `AppStack` (Feed/CreatePost/PostDetail), switched based on auth state.
- **Zustand** for the one piece of real client state: the auth session (`accessToken`, `refreshToken`, `user`).
- **TanStack Query** for all server state — the feed, comments, and mutations (create post, like, comment) — with pagination via `useInfiniteQuery` and optimistic like toggling.
- **`expo-secure-store`** for persisting the auth session (iOS Keychain / Android Keystore).
- **`expo-notifications`** for push notifications — **Android only**, by design (see below). Expo's own officially-maintained library with a proper config plugin; chosen over an initial `react-native-firebase` + `notifee` combo after Notifee's lack of an official Expo plugin caused a native build failure (`Doc/plan.md` section 7).

## Architecture — feature-based

```
src/
├── features/
│   ├── auth/          # store (Zustand), api, hooks, Login/Signup screens
│   ├── feed/           # api, hooks, FeedScreen, PostCard, UsernameFilterBar
│   ├── posts/           # create post + post detail screens
│   ├── comments/         # api, hooks, CommentList/CommentInput
│   ├── likes/              # api, optimistic like mutation
│   └── notifications/       # Android-gated expo-notifications wiring
└── shared/
    ├── api/            # axios instance + auth-refresh interceptor
    ├── components/      # Button, FormField, Loading/Error/Empty views
    ├── navigation/        # AuthStack, AppStack, RootNavigator
    ├── hooks/              # useDebouncedValue
    └── constants/           # API base URL
```

Each feature owns its own `screens/components/api/hooks` — mirrors the backend's `modules/` layout (see `Doc/plan.md` section 3).

## Authentication

Short-lived access tokens (15 min) + rotated refresh tokens, matching the backend. The axios client (`src/shared/api/client.ts`) implements:
- A request interceptor that attaches the current access token.
- A response interceptor that, on a 401, refreshes and retries — using a **single shared in-flight refresh promise** so multiple requests hitting 401 at once don't each fire their own `/auth/refresh` call and race against the single-use refresh token (`Doc/plan.md` section 6.5).
- A silent refresh on app launch (`useBootstrapAuth`) that restores the session from secure storage and validates/rotates it before showing any authenticated screen.

## Notifications — Android only, by design

Two facts make real push notifications on iOS impossible for this project regardless of effort:
1. Firebase → APNs delivery requires a **paid Apple Developer Program membership** (for the APNs key) — there's no workaround.
2. Even with one, the iOS Simulator can't receive real remote pushes over the network.

So: every function in `features/notifications/services/pushNotifications.ts` is a deliberate no-op on iOS (`Platform.OS !== 'android'` guards throughout). The rest of the app — auth, feed, posts, likes, comments — works identically on both platforms. See `Doc/plan.md` section 7.7 for the full reasoning.

Uses `expo-notifications` (not `react-native-firebase` + `notifee`) — Expo's own officially-maintained library, with a proper config plugin for the `expo prebuild` workflow. Background/killed-state notification display is handled natively, so there's no separate background-handler file to register at the app entry point.

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Firebase config files
Place these two files (not committed to git) in this `mobile/` folder:
- `google-services.json` — from the Firebase Android app registration. **Already in place.**
- `GoogleService-Info.plist` — from the free Firebase iOS app registration (exists purely so the native module doesn't crash on iOS launch; carries no push capability — see above). **Still needed** before the iOS build can run.

`app.json` already references both via `android.googleServicesFile` / `ios.googleServicesFile`.

### 3. Point the app at your backend
Edit `src/shared/constants/config.ts` if the backend isn't running on the default local addresses (`http://10.0.2.2:4000/api` for the Android emulator, `http://localhost:4000/api` for the iOS Simulator), or once it's deployed, set `DEPLOYED_API_URL`.

### 4. Generate the native projects and run
No EAS account needed — everything builds locally:
```
npx expo prebuild        # generates android/ and ios/ from app.json + config plugins
npx expo run:android     # builds and launches on an Android emulator/device
npx expo run:ios         # builds and launches on the iOS Simulator
```
Commit the generated `android/`/`ios/` folders after `prebuild` — see `Doc/plan.md` section 3/7.2 for why (no EAS to regenerate them later). If `app.json`'s plugin config changes afterward, re-run `npx expo prebuild --clean` and re-commit.

### 5. Building the release APK
```
# one-time: generate a release keystore and configure signing in android/app/build.gradle
cd android && ./gradlew assembleRelease
```
Output: `android/app/build/outputs/apk/release/app-release.apk`.

## Testing notifications

Requires an Android emulator/device with **Google Play services** (standard Android Studio AVDs with a "Play Store" image work). Test with two accounts: like/comment from Account B on Account A's post and confirm Account A's device shows exactly one notification, in foreground, background, and killed states.
