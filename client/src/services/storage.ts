/**
 * Local persistence. AsyncStorage uses device storage on Android/iOS and
 * localStorage on the web. Cloud sync will layer on top of this once accounts exist.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function loadJSON<T = unknown>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (e.g. private browsing); the app keeps working in memory.
  }
}
