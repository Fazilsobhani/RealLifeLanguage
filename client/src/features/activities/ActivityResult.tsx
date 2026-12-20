import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, FadeIn, PrimaryButton, ProgressRing } from '../../components/ui';
import { useI18n } from '../../i18n/useI18n';
import { colors } from '../../theme';

export function ActivityResult({ title, correct, total, passed, message, xp, onContinue, continueLabel, onRetry }: {
  title: string; correct: number; total: number; passed: boolean; message: string; xp: number;
  onContinue: () => void; continueLabel: string; onRetry?: () => void;
}) {
  const { t, num } = useI18n();
  const ratio = total ? correct / total : 0;
  return (
    <FadeIn>
      <Card style={st.card}>
        <Text style={st.emoji}>{passed ? '🎉' : '💪'}</Text>
        <Text style={st.title}>{title}</Text>
        <View style={{ marginTop: 18 }}>
          <ProgressRing value={ratio} size={120} stroke={10} color={passed ? colors.success : colors.warning} track="#EEEAE2">
            <Text style={st.score}>{num(correct)}/{num(total)}</Text>
            <Text style={[st.pct, { color: passed ? colors.success : colors.warning }]}>{num(Math.round(ratio * 100))}%</Text>
          </ProgressRing>
        </View>
        {xp > 0 ? <Text style={st.xp}>+{num(xp)} {t.xp}</Text> : null}
        <Text style={st.message}>{message}</Text>
      </Card>
      <PrimaryButton label={continueLabel} onPress={onContinue} icon="arrow-forward" />
      {onRetry ? <PrimaryButton label={t.retry} secondary onPress={onRetry} icon="refresh" /> : null}
    </FadeIn>
  );
}

const st = StyleSheet.create({
  card: { alignItems: 'center', marginTop: 16, paddingVertical: 28 },
  emoji: { fontSize: 46 },
  title: { fontSize: 21, fontWeight: '900', color: colors.ink, marginTop: 6, textAlign: 'center' },
  score: { fontSize: 26, fontWeight: '900', color: colors.ink },
  pct: { fontSize: 13, fontWeight: '900' },
  xp: { marginTop: 14, fontSize: 15, fontWeight: '900', color: colors.goldDark, backgroundColor: colors.goldWash, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, overflow: 'hidden' },
  message: { fontSize: 14, lineHeight: 21, color: colors.muted, textAlign: 'center', marginTop: 14, maxWidth: 420 },
});
