import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// expo-secure-store maps to the OS-level Keychain (iOS) / Keystore (Android) — concepts
// that don't exist in a browser, so its web build doesn't actually implement the API (it
// throws at runtime rather than failing to compile). localStorage is the natural web
// equivalent for what this app actually needs from it: persisting the auth session across
// reloads. It's not hardware-backed the way Keychain/Keystore are, but this app has no
// web-specific security requirement beyond that.
export async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
