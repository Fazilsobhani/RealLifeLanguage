import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Icon, PrimaryButton, Screen, SectionHeader } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import { INTERFACE_LANGUAGES } from '../../i18n/strings';
import { useI18n } from '../../i18n/useI18n';
import { appVersion, updateInfo, useAppUpdates } from '../../services/updates';
import { useAppState } from '../../state/AppState';
import { colors, radius } from '../../theme';

export function SettingsScreen() {
  const { state, dispatch } = useAppState();
  const { t, ui, align } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const updates = useAppUpdates();
  const info = updateInfo();
  const learning = getLanguage(state.learningLanguage);

  const reset = () => {
    if (!confirming) { setConfirming(true); setResetDone(false); return; }
    dispatch({ type: 'resetProgress' });
    setConfirming(false);
    setResetDone(true);
  };

  const updateMessage = {
    disabled: t.updatesDisabled, idle: '', checking: t.checking, downloading: t.checking,
    ready: t.updateReady, none: t.upToDate, error: t.updateError,
  }[updates.status];

  return (
    <Screen back title={t.settings}>
      <SectionHeader title={t.interfaceLanguage} subtitle={t.interfaceLanguageSub} />
      <View style={st.choices}>
        {INTERFACE_LANGUAGES.map(l => {
          const selected = l.id === ui;
          return (
            <Pressable
              key={l.id} onPress={() => dispatch({ type: 'setInterfaceLanguage', language: l.id })}
              style={[st.choice, selected && st.choiceSelected]} accessibilityRole="radio" accessibilityState={{ selected }}
            >
              <Text style={[st.choiceText, selected && st.choiceTextSelected]}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title={t.updates} />
      <Card>
        <View style={st.row}>
          <Icon name="cloud-download" size={20} color={colors.goldDark} />
          <Text style={[st.body, { flex: 1 }, align]}>{t.version} {appVersion}{info.channel ? ` · ${info.channel}` : ''}</Text>
        </View>
        {info.updateId && !info.isEmbedded ? <Text style={[st.small, align]}>ID {info.updateId.slice(0, 8)}</Text> : null}
        {updateMessage ? <Text style={[st.body, { marginTop: 10 }, align]}>{updateMessage}</Text> : null}
        {updates.status === 'ready' ? (
          <PrimaryButton label={t.restartNow} icon="refresh" onPress={updates.restart} />
        ) : info.enabled ? (
          <PrimaryButton
            label={updates.status === 'checking' || updates.status === 'downloading' ? t.checking : t.checkUpdates}
            secondary icon="cloud-download" onPress={updates.check}
            disabled={updates.status === 'checking' || updates.status === 'downloading'}
          />
        ) : null}
      </Card>

      <SectionHeader title={t.contentStatus} />
      <Card>
        <Text style={[st.label, align]}>{t.variety} · {learning.name}</Text>
        <Text style={[st.body, align]}>{learning.variety[ui]}</Text>
        <Text style={[st.body, align, { marginTop: 12 }]}>{t.contentStatusText}</Text>
      </Card>

      <View style={{ marginTop: 22 }}>
        <PrimaryButton label={confirming ? t.resetConfirm : t.resetProgress} secondary icon="refresh" onPress={reset} />
        {resetDone ? <Text style={[st.done, align]}>{t.resetDone}</Text> : null}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  choices: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1, paddingVertical: 14, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center' },
  choiceSelected: { borderColor: colors.gold, backgroundColor: colors.goldWash },
  choiceText: { fontSize: 15, fontWeight: '800', color: colors.inkSoft },
  choiceTextSelected: { color: colors.goldDark },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 1.2, color: '#9B9B95', textTransform: 'uppercase' },
  body: { fontSize: 13, lineHeight: 21, color: colors.inkSoft, marginTop: 2 },
  small: { fontSize: 11, color: colors.muted, marginTop: 4 },
  done: { fontSize: 12, color: colors.success, marginTop: 10 },
});
