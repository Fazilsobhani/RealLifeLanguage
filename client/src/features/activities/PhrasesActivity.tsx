import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton, ProgressBar } from '../../components/ui';
import type { Expression } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useEarnXp } from '../../state/AppState';
import { XP } from '../../state/model';
import { colors } from '../../theme';
import { ExpressionCard } from '../lesson/ExpressionCard';
import type { SessionResult } from './ListeningSession';

export function PhrasesActivity({ expressions, onFinish }: { expressions: Expression[]; onFinish: (r: SessionResult) => void }) {
  const { t, num } = useI18n();
  const earn = useEarnXp();
  const [index, setIndex] = useState(0);
  const seen = useRef(new Set<number>());
  const xp = useRef(0);

  useEffect(() => {
    if (seen.current.has(index)) return;
    seen.current.add(index);
    xp.current += XP.phraseViewed;
    earn(XP.phraseViewed);
  }, [index, earn]);

  const expression = expressions[index];
  const isLast = index === expressions.length - 1;

  return (
    <View>
      <View style={st.progress}>
        <Text style={st.progressText}>{t.phrase} {num(index + 1)} {t.of} {num(expressions.length)}</Text>
        <View style={{ flex: 1 }}><ProgressBar value={(index + 1) / expressions.length} color={colors.gold} /></View>
      </View>
      <ExpressionCard key={expression.key} expression={expression} />
      {expression.review === 'draft' ? <Text style={st.draft}>{t.draft}</Text> : null}
      <View style={st.nav}>
        <PrimaryButton
          label={t.previous} secondary disabled={index === 0} style={{ flex: 1 }} icon="chevron-back"
          onPress={() => setIndex(i => Math.max(0, i - 1))}
        />
        <PrimaryButton
          label={isLast ? t.finish : t.next} style={{ flex: 1.6 }}
          onPress={() => (isLast
            ? onFinish({ correct: expressions.length, total: expressions.length, xp: xp.current })
            : setIndex(i => i + 1))}
        />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  progressText: { fontSize: 12, fontWeight: '800', color: colors.muted },
  draft: { fontSize: 9, color: colors.faint, letterSpacing: 1, textAlign: 'center', marginTop: 10 },
  nav: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
