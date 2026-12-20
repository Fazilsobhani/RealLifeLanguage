import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n/useI18n';
import { useAppUpdates } from '../services/updates';
import { colors, radius, shadow } from '../theme';
import { Icon } from './ui';

/** Shown above the tab bar when a downloaded update is ready to apply. */
export function UpdateBanner() {
  const { status, restart } = useAppUpdates({ checkOnLaunch: true });
  const { t, align } = useI18n();
  const [dismissed, setDismissed] = useState(false);
  const insets = useSafeAreaInsets();
  if (status !== 'ready' || dismissed) return null;
  return (
    <View style={[st.wrap, { bottom: 70 + insets.bottom }]} pointerEvents="box-none">
      <View style={st.banner}>
        <Icon name="cloud-download" size={22} color={colors.goldLight} />
        <Text style={[st.text, align]}>{t.updateReady}</Text>
        <Pressable onPress={restart} style={st.button} accessibilityRole="button">
          <Text style={st.buttonText}>{t.restartNow}</Text>
        </Pressable>
        <Pressable onPress={() => setDismissed(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel="close">
          <Icon name="close" size={18} color="#B9C3CD" />
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.ink, borderRadius: radius.lg,
    padding: 12, maxWidth: 560, width: '100%', ...shadow,
  },
  text: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '700' },
  button: { backgroundColor: colors.gold, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  buttonText: { color: '#fff', fontWeight: '900', fontSize: 12 },
});
