import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/ui';
import { getLesson } from '../../content/repository';
import type { SituationId } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { ACTIVITIES, type ActivityId } from '../../state/model';
import { ActivityResult } from '../activities/ActivityResult';
import { ListeningSession, type SessionResult } from '../activities/ListeningSession';
import { PhrasesActivity } from '../activities/PhrasesActivity';
import { QuizSession } from '../activities/QuizSession';
import { useRolePlay } from '../activities/RolePlaySession';
import { SpeakingSession } from '../activities/SpeakingSession';
import { hasPassed } from '../quiz/buildQuiz';
import { activityTitle } from './activityMeta';

/** Hosts one activity of a lesson, records the result and offers the next activity. */
export function ActivityScreen({ situationId, activity }: { situationId: SituationId; activity: ActivityId }) {
  const { state, dispatch } = useAppState();
  const { t, ui } = useI18n();
  const lesson = useMemo(() => getLesson(situationId, state.learningLanguage), [situationId, state.learningLanguage]);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);

  const passedRule = (r: SessionResult) =>
    activity === 'quiz' || activity === 'listen' ? hasPassed(r.correct, r.total) : true;

  const finish = (r: SessionResult) => {
    dispatch({
      type: 'recordActivity', language: lesson.language.id, situation: situationId, activity,
      correct: r.correct, total: r.total, passed: passedRule(r),
    });
    setResult(r);
  };

  const nextActivity = ACTIVITIES[ACTIVITIES.indexOf(activity) + 1];
  const goNext = () => {
    if (nextActivity) {
      router.replace({ pathname: '/lesson/[situationId]/[activity]', params: { situationId, activity: nextActivity } });
    } else {
      router.back();
    }
  };
  const retry = () => { setResult(null); setAttempt(a => a + 1); };

  const title = `${activityTitle(t, activity)} · ${lesson.situation.title[ui]}`;
  const sayExpressions = lesson.expressions.filter(e => e.concept.role === 'say');

  if (result) {
    const passed = passedRule(result);
    return (
      <Screen back title={title}>
        <ActivityResult
          title={activity === 'quiz' ? t.resultTitle : t.activityDone}
          correct={result.correct} total={result.total} passed={passed} xp={result.xp}
          message={activity === 'quiz' ? (passed ? t.resultPassed : t.resultFailed) : passed ? t.finishText : t.resultFailed}
          continueLabel={nextActivity ? activityTitle(t, nextActivity) : t.home}
          onContinue={goNext}
          onRetry={activity === 'phrases' ? undefined : retry}
        />
      </Screen>
    );
  }

  if (activity === 'roleplay') return <RolePlayScreen key={attempt} title={title} lesson={lesson} onFinish={finish} />;

  return (
    <Screen back title={title}>
      <View key={attempt}>
        {activity === 'phrases' ? <PhrasesActivity expressions={lesson.expressions} onFinish={finish} /> : null}
        {activity === 'listen' ? <ListeningSession expressions={lesson.expressions} onFinish={finish} /> : null}
        {activity === 'speak' ? <SpeakingSession expressions={sayExpressions} onFinish={finish} /> : null}
        {activity === 'quiz' ? <QuizSession expressions={lesson.expressions} onFinish={finish} /> : null}
      </View>
    </Screen>
  );
}

export function RolePlayScreen({ title, lesson, onFinish }: {
  title: string; lesson: ReturnType<typeof getLesson>; onFinish: (r: SessionResult) => void;
}) {
  const view = useRolePlay(lesson, onFinish);
  return <Screen back title={title} stickToBottom footer={view.controls}>{view.messages}</Screen>;
}
