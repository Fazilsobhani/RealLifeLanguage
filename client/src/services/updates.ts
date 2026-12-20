/**
 * Over-the-air updates with EAS Update (expo-updates).
 *
 * In an installed build, the app checks for a newer JavaScript bundle on launch
 * and offers a restart once it is downloaded. Native changes (new native
 * modules, permissions, app icon…) still need a new APK.
 * In Expo Go, development and on the web, updates are disabled.
 */
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useCallback, useEffect, useState } from 'react';

export type UpdateStatus = 'disabled' | 'idle' | 'checking' | 'downloading' | 'ready' | 'none' | 'error';

export const appVersion = Constants.expoConfig?.version ?? '—';

export function updateInfo() {
  return {
    enabled: Updates.isEnabled,
    channel: Updates.channel,
    runtimeVersion: Updates.runtimeVersion,
    updateId: Updates.updateId,
    createdAt: Updates.createdAt,
    isEmbedded: Updates.isEmbeddedLaunch,
  };
}

export function useAppUpdates({ checkOnLaunch = false } = {}) {
  const [status, setStatus] = useState<UpdateStatus>(Updates.isEnabled ? 'idle' : 'disabled');

  const check = useCallback(async () => {
    if (!Updates.isEnabled) { setStatus('disabled'); return; }
    try {
      setStatus('checking');
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) { setStatus('none'); return; }
      setStatus('downloading');
      await Updates.fetchUpdateAsync();
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (checkOnLaunch && Updates.isEnabled && !__DEV__) check();
  }, [checkOnLaunch, check]);

  const restart = useCallback(() => { Updates.reloadAsync().catch(() => setStatus('error')); }, []);

  return { status, check, restart };
}
