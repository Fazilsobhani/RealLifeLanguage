/**
 * Pronunciation playback with the device's built-in text-to-speech.
 * No API key or server is needed. Voice quality depends on the voices installed
 * on the device; recorded native audio can replace this later per expression.
 */
import * as Speech from 'expo-speech';

export function speak(text: string, languageTag: string, rate = 0.85) {
  Speech.stop();
  Speech.speak(text, { language: languageTag, rate });
}

export function stopSpeaking() {
  Speech.stop();
}

/** Speaks after whatever is already playing (used for consecutive dialogue lines). */
export function speakQueued(text: string, languageTag: string, rate = 0.9) {
  Speech.speak(text, { language: languageTag, rate });
}
