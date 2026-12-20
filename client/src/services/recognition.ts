/**
 * Speech recognition via expo-speech-recognition.
 *
 * - Android/iOS: the device's own recogniser (needs a development or release
 *   build; Expo Go does not include this native module).
 * - Web: the browser's Web Speech API (Chrome and Edge).
 *
 * The module is loaded defensively so the rest of the app keeps working
 * wherever it is unavailable.
 */
import type * as SpeechRecognition from 'expo-speech-recognition';

type Module = typeof SpeechRecognition.ExpoSpeechRecognitionModule;

let recognizer: Module | null = null;
try {
  recognizer = (require('expo-speech-recognition') as typeof SpeechRecognition).ExpoSpeechRecognitionModule;
} catch {
  recognizer = null;
}

export function getRecognizer(): Module | null {
  return recognizer;
}

export function isRecognitionAvailable(): boolean {
  try {
    return !!recognizer && recognizer.isRecognitionAvailable();
  } catch {
    return false;
  }
}
