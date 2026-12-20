import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Icon, PrimaryButton, ProgressBar } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import type { Expression } from '../../content/types';
import { textDirection, useI18n } from '../../i18n/useI18n';
import { feedbackError, feedbackSuccess } from '../../services/feedback';
import { speak } from '../../services/speech';
import { useAppState, useEarnXp } from '../../state/AppState';
import { XP } from '../../state/model';
import { colors, radius } from '../../theme';
import { buildListening } from '../quiz/buildQuiz';
import { ChoiceList } from './ChoiceList';

export type SessionResult = { correct: number; total: number; xp: number };

export function ListeningSession({ expressions, onFinish }: {
  expressions: Expression[]; onFinish: (r: SessionResult) => void;
}) {
  const { dispatch } = useAppState();
  const earn = useEarnXp();
  const { t, align, num, meaningLang, ui } = useI18n();
  const questions = useMemo(() => buildListening(expressions, meaningLang), [expressions, meaningLang]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(0);

  const q = questions[index];
  const language = q ? getLanguage(q.expression.languageId) : null;

  useEffect(() => {
    if (q && language) speak(q.prompt, language.speechTag);
  }, [q, language]);

  if (!q || !language) return null;

  const pick = (id: string) => {
    setPicked(id);
    if (id === q.correctOptionId) {
      feedbackSuccess();
      setCorrect(c => c + 1);
      setXp(x => x + XP.listenCorrect);
      earn(XP.listenCorrect);
    } else {
      feedbackError();
      dispatch({ type: 'addMistake', key: q.expression.key });
    }
  };

  const next = () => {
    if (index === questions.length - 1) {
      onFinish({ correct, total: questions.length, xp });
      return;
    }
    setIndex(i => i + 1);
    setPicked(null);
    setShowText(false);
  };

  return (
    <View>
      <View style={st.progress}>
        <Text style={st.progressText}>{num(index + 1)} / {num(questions.length)}</Text>
        <View style={{ flex: 1 }}><ProgressBar value={(index + (picked ? 1 : 0)) / questions.length} color={colors.gold} /></View>
      </View>

      <Card style={{ marginTop: 14, alignItems: 'center' }}>
        <Text style={[st.prompt, align]}>{t.listenPrompt}</Text>
        <View style={st.players}>
          <Pressable onPress={() => speak(q.prompt, language.speechTag)} style={st.play} accessibilityRole="button" accessibilityLabel={t.playAgain}>
            <Icon name="volume-high" size={34} color="#fff" />
          </Pressable>
          <Pressable onPress={() => speak(q.prompt, language.speechTag, 0.55)} style={st.slow} accessibilityRole="button" accessibilityLabel={t.slow}>
            <Icon name="speedometer" size={20} color={colors.goldDark} />
            <Text style={st.slowText}>{t.slow}</Text>
          </Pressable>
        </View>
        {showText || picked ? (
          <View style={{ marginTop: 14, alignSelf: 'stretch' }}>
            <Text style={[st.text, textDirection(language.rtl)]}>{q.prompt}</Text>
            {q.expression.transliteration ? <Text style={st.translit}>{q.expression.transliteration}</Text> : null}
          </View>
        ) : (
          <Pressable onPress={() => setShowText(true)} style={st.reveal} hitSlop={8}>
            <Icon name="eye" size={15} color={colors.muted} />
            <Text style={st.revealText}>{t.showText}</Text>
          </Pressable>
        )}
      </Card>

      <ChoiceList options={q.options} correctId={q.correctOptionId} picked={picked} onPick={pick} rtl={meaningLang === 'fa'} />

      {picked ? (
        <View style={[st.feedback, picked === q.correctOptionId ? st.good : st.bad]}>
          <Text style={[st.feedbackTitle, { color: picked === q.correctOptionId ? colors.success : colors.warning }, align]}>
            {picked === q.correctOptionId ? t.correct : t.incorrect}
          </Text>
          <Text style={[st.feedbackText, align]}>{q.expression.concept.usage[ui]}</Text>
        </View>
      ) : null}
      {picked ? <PrimaryButton label={index === questions.length - 1 ? t.seeResult : t.nextQuestion} onPress={next} /> : null}
    </View>
  );
}

const st = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  progressText: { fontSize: 12, fontWeight: '800', color: colors.muted },
  prompt: { fontSize: 15, fontWeight: '800', color: colors.ink, alignSelf: 'stretch' },
  players: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 18 },
  play: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  slow: { alignItems: 'center', gap: 2, padding: 10, borderRadius: radius.md, backgroundColor: colors.goldWash },
  slowText: { fontSize: 11, fontWeight: '800', color: colors.goldDark },
  reveal: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  revealText: { fontSize: 12, color: colors.muted, fontWeight: '700' },
  text: { fontSize: 20, lineHeight: 30, fontWeight: '800', color: colors.ink },
  translit: { fontSize: 13, color: colors.goldDark, fontStyle: 'italic', marginTop: 4 },
  feedback: { padding: 14, borderRadius: radius.md, marginTop: 14 },
  good: { backgroundColor: colors.successWash },
  bad: { backgroundColor: colors.warningWash },
  feedbackTitle: { fontSize: 15, fontWeight: '900' },
  feedbackText: { fontSize: 13, lineHeight: 20, color: colors.inkSoft, marginTop: 4 },
});
