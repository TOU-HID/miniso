import { Platform } from 'react-native';

// Android can't reach the host machine via "localhost". The emulator has a special
// 10.0.2.2 alias for that, but a real physical device has no such alias — it needs the
// host machine's actual LAN IP, and must be on the same WiFi network. The emulator can
// reach that same LAN IP too in the default networking mode, so using it here works for
// both without needing a separate build. Update this if your machine's IP changes
// (`ipconfig getifaddr en0` on macOS). iOS Simulator shares the host's network namespace,
// so "localhost" works there directly regardless.
const HOST_LAN_IP = '192.168.10.216';
const LOCAL_API_URL =
  Platform.OS === 'android'
    ? `http://${HOST_LAN_IP}:4000/api`
    : 'http://localhost:4000/api';

// Swap this once the backend is deployed (plan.md section 2 — Render).
const DEPLOYED_API_URL = 'https://miniso-duhk.onrender.com/api';

export const API_BASE_URL = DEPLOYED_API_URL || LOCAL_API_URL;

export const NOTIFICATION_CHANNEL_ID = 'default';
