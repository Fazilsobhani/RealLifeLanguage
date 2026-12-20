import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, ListenButton, PrimaryButton, ProgressBar } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import type { Expression } from '../../content/types';
import { textDirection, useI18n } from '../../i18n/useI18n';
import { feedbackError, feedbackSuccess } from '../../services/feedback';
import { useAppState, useEarnXp } from '../../state/AppState';
import { XP } from '../../state/model';
import { colors, radius } from '../../theme';
import { buildQuiz } from '../quiz/buildQuiz';
import { ChoiceList } from './ChoiceList';
import type { SessionResult } from './ListeningSession';

/** Multiple-choice check. In review mode, right answers remove the phrase from the mistakes list. */
export function QuizSession({ expressions, pool, mode = 'quiz', onFinish }: {
  expressions: Expression[]; pool?: Expression[]; mode?: 'quiz' | 'review'; onFinish: (r: SessionResult) => void;
}) {
  const { dispatch } = useAppState();
  const earn = useEarnXp();
  const { t, ui, align, num, meaningLang } = useI18n();
  const questions = useMemo(() => buildQuiz(expressions, meaningLang, Date.now(), 4, pool ?? expressions), [expressions, meaningLang, pool]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(0);

  const q = questions[index];
  if (!q) return null;
  const language = getLanguage(q.expression.languageId);
  const isRight = picked === q.correctOptionId;
  const promptIsTarget = q.kind === 'understand';

  const pick = (id: string) => {
    setPicked(id);
    const reward = mode === 'review' ? XP.reviewCorrect : XP.quizCorrect;
    if (id === q.correctOptionId) {
      feedbackSuccess();
      setCorrect(c => c + 1);
      setXp(x => x + reward);
      earn(reward);
      if (mode === 'review') dispatch({ type: 'clearMistake', key: q.expression.key });
    } else {
      feedbackError();
      dispatch({ type: 'addMistake', key: q.expression.key });
    }
  };

  const next = () => {
    if (index === questions.length - 1) { onFinish({ correct, total: questions.length, xp }); return; }
    setIndex(i => i + 1);
    setPicked(null);
  };

  return (
    <View>
      <View style={st.progress}>
        <Text style={st.progressText}>{t.question} {num(index + 1)} {t.of} {num(questions.length)}</Text>
        <View style={{ flex: 1 }}><ProgressBar value={(index + (picked ? 1 : 0)) / questions.length} color={colors.gold} /></View>
      </View>

      <Card style={{ marginTop: 14 }}>
        <Text style={[st.question, align]}>{q.kind === 'produce' ? t.producePrompt : t.understandPrompt}</Text>
        <Text style={[st.prompt, textDirection(promptIsTarget ? language.rtl : meaningLang === 'fa')]}>{q.prompt}</Text>
        {q.promptTransliteration ? <Text style={st.translit}>{q.promptTransliteration}</Text> : null}
        {promptIsTarget ? <View style={{ marginTop: 10 }}><ListenButton text={q.prompt} languageTag={language.speechTag} /></View> : null}
      </Card>

      <ChoiceList
        options={q.options} correctId={q.correctOptionId} picked={picked} onPick={pick}
        rtl={q.kind === 'produce' ? language.rtl : meaningLang === 'fa'}
      />

      {picked ? (
        <View style={[st.feedback, isRight ? st.good : st.bad]}>
          <Text style={[st.feedbackTitle, { color: isRight ? colors.success : colors.warning }, align]}>
            {isRight ? t.correct : t.incorrect}
          </Text>
          <Text style={[st.feedbackText, align]}>{q.expression.concept.usage[ui]}</Text>
          {q.kind === 'produce' ? (
            <View style={{ marginTop: 8 }}><ListenButton text={q.expression.text} languageTag={language.speechTag} compact light /></View>
          ) : null}
        </View>
      ) : null}
      {picked ? <PrimaryButton label={index === questions.length - 1 ? t.seeResult : t.nextQuestion} onPress={next} /> : null}
    </View>
  );
}

const st = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  progressText: { fontSize: 12, fontWeight: '800', color: colors.muted },
  question: { fontSize: 14, fontWeight: '800', color: colors.muted },
  prompt: { fontSize: 22, lineHeight: 32, fontWeight: '900', color: colors.ink, marginTop: 8 },
  translit: { fontSize: 13, fontStyle: 'italic', color: colors.goldDark, marginTop: 4 },
  feedback: { padding: 14, borderRadius: radius.md, marginTop: 14 },
  good: { backgroundColor: colors.successWash },
  bad: { backgroundColor: colors.warningWash },
  feedbackTitle: { fontSize: 15, fontWeight: '900' },
  feedbackText: { fontSize: 13, lineHeight: 20, color: colors.inkSoft, marginTop: 4 },
});
