/** Haptic feedback for answers. Silently does nothing where unsupported (web). */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export function feedbackSuccess() {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function feedbackError() {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}

export function feedbackTap() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}
