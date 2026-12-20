import { Redirect, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/ui';
import { getExpressionByKey, getLesson, listSituations } from '../../content/repository';
import type { Expression } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { ActivityResult } from '../activities/ActivityResult';
import { ListeningSession, type SessionResult } from '../activities/ListeningSession';
import { QuizSession } from '../activities/QuizSession';
import { SpeakingSession } from '../activities/SpeakingSession';
import { mulberry32, sample } from '../shared/random';

export type PracticeMode = 'review' | 'listen' | 'speak' | 'talk';

export function PracticeSessionScreen({ mode }: { mode: PracticeMode }) {
  const { state } = useAppState();
  const { t } = useI18n();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const language = state.learningLanguage;

  const expressions = useMemo<Expression[]>(() => {
    const rand = mulberry32(Date.now() + attempt);
    const all = listSituations().flatMap(s => getLesson(s.id, language).expressions);
    if (mode === 'review') {
      return state.mistakes.filter(k => k.startsWith(`${language}:`)).map(getExpressionByKey)
        .filter((e): e is Expression => e !== null).slice(0, 10);
    }
    if (mode === 'listen') return sample(all, 8, rand);
    if (mode === 'speak') return sample(all.filter(e => e.concept.role === 'say'), 5, rand);
    return [];
    // Review list is frozen for the session so answering doesn't reshuffle it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, language, attempt]);

  // Wrong options for review questions come from every phrase in the language.
  const pool = useMemo(
    () => listSituations().flatMap(s => getLesson(s.id, language).expressions),
    [language],
  );

  if (mode === 'talk') {
    const situations = listSituations();
    const pick = situations[Math.floor(Math.random() * situations.length)];
    return <Redirect href={{ pathname: '/lesson/[situationId]/[activity]', params: { situationId: pick.id, activity: 'roleplay' } }} />;
  }

  const title = { review: t.reviewTitle, listen: t.mixListen, speak: t.mixSpeak }[mode];

  if (result) {
    return (
      <Screen back title={title}>
        <ActivityResult
          title={t.activityDone} correct={result.correct} total={result.total} xp={result.xp}
          passed={result.total > 0 && result.correct / result.total >= 0.7}
          message={t.finishText} continueLabel={t.home} onContinue={() => router.back()}
          onRetry={() => { setResult(null); setAttempt(a => a + 1); }}
        />
      </Screen>
    );
  }

  if (expressions.length < (mode === 'review' ? 1 : 4)) {
    return <Screen back title={title}><View /></Screen>;
  }

  return (
    <Screen back title={title}>
      <View key={attempt}>
        {mode === 'review' ? <QuizSession expressions={expressions} pool={pool} mode="review" onFinish={setResult} /> : null}
        {mode === 'listen' ? <ListeningSession expressions={expressions} onFinish={setResult} /> : null}
        {mode === 'speak' ? <SpeakingSession expressions={expressions} onFinish={setResult} /> : null}
      </View>
    </Screen>
  );
}
