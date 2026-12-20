import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Icon, ListenButton, PrimaryButton, ProgressBar } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import type { Expression } from '../../content/types';
import { meaningLanguageFor } from '../../i18n/strings';
import { textDirection, useI18n } from '../../i18n/useI18n';
import { feedbackError, feedbackSuccess } from '../../services/feedback';
import { speak } from '../../services/speech';
import { useEarnXp } from '../../state/AppState';
import { XP } from '../../state/model';
import { colors, radius } from '../../theme';
import { MicButton } from '../speaking/MicButton';
import { bestScore, gradeFor, type SpeechGrade } from '../speaking/score';
import { useRecognizer } from '../speaking/useRecognizer';
import type { SessionResult } from './ListeningSession';

type Attempt = { score: number; heard: string; grade: SpeechGrade };

export function SpeakingSession({ expressions, onFinish }: {
  expressions: Expression[]; onFinish: (r: SessionResult) => void;
}) {
  const { t, ui, align, num } = useI18n();
  const earn = useEarnXp();
  const [index, setIndex] = useState(0);
  const [best, setBest] = useState<(Attempt | null)[]>(() => expressions.map(() => null));
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [selfCheck, setSelfCheck] = useState(false);

  const expression = expressions[index];
  const language = getLanguage(expression.languageId);
  const rec = useRecognizer(language.speechTag);
  const meaningLanguage = meaningLanguageFor(ui, expression.languageId);
  const unavailable = rec.status === 'unavailable';

  // Score as soon as the recogniser delivers its final transcript.
  useEffect(() => {
    if (rec.status !== 'done' || !rec.alternatives.length) return;
    const { score, heard } = bestScore(expression.text, rec.alternatives);
    const result = { score, heard, grade: gradeFor(score) };
    setAttempt(result);
    if (result.grade === 'retry') feedbackError(); else feedbackSuccess();
    setBest(prev => prev.map((b, i) => (i === index && (!b || b.score < score) ? result : b)));
  }, [rec.status, rec.alternatives, expression.text, index]);

  const next = () => {
    const isLast = index === expressions.length - 1;
    if (isLast) {
      const final = best;
      const correct = final.filter(b => b && b.grade !== 'retry').length;
      const xp = final.reduce((sum, b) => sum + (b?.grade === 'great' ? XP.speakGreat : b?.grade === 'close' ? XP.speakClose : 0), 0)
        + (unavailable ? expressions.length * XP.speakClose : 0);
      earn(xp);
      onFinish({ correct: unavailable ? expressions.length : Math.min(correct, expressions.length), total: expressions.length, xp });
      return;
    }
    setIndex(i => i + 1);
    setAttempt(null);
    setSelfCheck(false);
    rec.reset();
  };

  const listening = rec.status === 'listening';
  const tone = attempt?.grade === 'great' ? colors.success : attempt?.grade === 'close' ? colors.goldDark : colors.warning;
  const message = attempt?.grade === 'great' ? t.gradeGreat : attempt?.grade === 'close' ? t.gradeClose : t.gradeRetry;

  return (
    <View>
      <View style={st.progress}>
        <Text style={st.progressText}>{num(index + 1)} / {num(expressions.length)}</Text>
        <View style={{ flex: 1 }}><ProgressBar value={(index + (attempt || selfCheck ? 1 : 0)) / expressions.length} color={colors.gold} /></View>
      </View>

      <Card style={{ marginTop: 14 }}>
        <Text style={[st.eyebrow, align]}>{t.speakPrompt}</Text>
        <Text style={[st.target, textDirection(language.rtl)]}>{expression.text}</Text>
        {expression.transliteration ? <Text style={st.translit}>{expression.transliteration}</Text> : null}
        <Text style={[st.meaning, textDirection(meaningLanguage === 'fa')]}>{expression.concept.meaning[meaningLanguage]}</Text>
        <View style={st.listenRow}>
          <ListenButton text={expression.text} languageTag={language.speechTag} />
          <Text style={st.slowHint} onPress={() => speak(expression.text, language.speechTag, 0.55)}>{t.slow}</Text>
        </View>
      </Card>

      {unavailable ? (
        <View style={st.notice}>
          <Icon name="mic-off" size={18} color={colors.goldDark} />
          <Text style={[st.noticeText, align]}>{t.recognitionUnavailable}</Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', marginTop: 18 }}>
          <MicButton
            listening={listening}
            onPress={listening ? rec.stop : () => { setAttempt(null); rec.start(); }}
            label={listening ? t.listeningNow : t.tapToSpeak}
          />
          {listening && rec.partial ? <Text style={st.partial}>{rec.partial}</Text> : null}
        </View>
      )}

      {rec.status === 'denied' ? <Text style={[st.error, align]}>{t.micDenied}</Text> : null}
      {rec.status === 'error' ? <Text style={[st.error, align]}>{rec.error === 'no-speech' ? t.noSpeech : rec.error}</Text> : null}

      {attempt ? (
        <View style={[st.result, { borderColor: tone }]}>
          <View style={st.resultTop}>
            <Text style={[st.resultScore, { color: tone }]}>{num(attempt.score)}%</Text>
            <Text style={[st.resultMsg, { color: tone }, align]}>{message}</Text>
          </View>
          <Text style={[st.heardLabel, align]}>{t.youSaid}:</Text>
          <Text style={[st.heard, textDirection(language.rtl)]}>«{attempt.heard}»</Text>
        </View>
      ) : null}

      {unavailable && !selfCheck ? (
        <PrimaryButton label={t.iSaidIt} onPress={() => setSelfCheck(true)} icon="checkmark-circle" />
      ) : null}
      {attempt || selfCheck ? (
        <PrimaryButton label={index === expressions.length - 1 ? t.seeResult : t.next} onPress={next} />
      ) : !unavailable ? (
        <PrimaryButton label={t.skip} secondary onPress={next} />
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  progressText: { fontSize: 12, fontWeight: '800', color: colors.muted },
  eyebrow: { fontSize: 11, fontWeight: '900', letterSpacing: 1, color: colors.gold, textTransform: 'uppercase' },
  target: { fontSize: 26, lineHeight: 38, fontWeight: '900', color: colors.ink, marginTop: 10 },
  translit: { fontSize: 14, fontStyle: 'italic', color: colors.goldDark, marginTop: 4 },
  meaning: { fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 10 },
  listenRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  slowHint: { fontSize: 12, fontWeight: '800', color: colors.goldDark, padding: 6 },
  notice: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: colors.goldWash, marginTop: 16 },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  partial: { fontSize: 15, color: colors.muted, fontStyle: 'italic', marginTop: 8, textAlign: 'center' },
  error: { fontSize: 13, color: colors.warning, marginTop: 10, textAlign: 'center' },
  result: { borderWidth: 1.5, borderRadius: radius.md, padding: 14, marginTop: 16, backgroundColor: colors.surface },
  resultTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  resultScore: { fontSize: 28, fontWeight: '900' },
  resultMsg: { flex: 1, fontSize: 14, fontWeight: '800' },
  heardLabel: { fontSize: 11, fontWeight: '800', color: colors.muted, marginTop: 10 },
  heard: { fontSize: 16, color: colors.ink, marginTop: 2 },
});
