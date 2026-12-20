import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, FadeIn, Icon, ListenButton, PrimaryButton } from '../../components/ui';
import type { Expression, Lesson } from '../../content/types';
import { textDirection, useI18n } from '../../i18n/useI18n';
import { feedbackError, feedbackSuccess, feedbackTap } from '../../services/feedback';
import { speakQueued, stopSpeaking } from '../../services/speech';
import { useEarnXp } from '../../state/AppState';
import { XP } from '../../state/model';
import { colors, radius, situationTheme } from '../../theme';
import { ScriptedPartner, type ConversationPartner, type LearnerPrompt } from '../roleplay/partner';
import { MicButton } from '../speaking/MicButton';
import { useRecognizer } from '../speaking/useRecognizer';
import type { SessionResult } from './ListeningSession';

type Message = { id: string; from: 'partner' | 'learner'; expression: Expression; score?: number };

export type RolePlayView = {
  messages: React.ReactNode;
  controls: React.ReactNode;
};

/**
 * Role-play conversation. Returns the message list and the reply controls
 * separately, so the screen can pin the controls to the bottom.
 */
export function useRolePlay(lesson: Lesson, onFinish: (r: SessionResult) => void): RolePlayView {
  const { t, ui, align, meaningLang } = useI18n();
  const earn = useEarnXp();
  const language = lesson.language;
  const partner = useMemo<ConversationPartner>(() => new ScriptedPartner(lesson), [lesson]);
  const rec = useRecognizer(language.speechTag);

  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState<LearnerPrompt | null>(null);
  const [missedThisTurn, setMissedThisTurn] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [showMeanings, setShowMeanings] = useState(false);
  const [done, setDone] = useState(false);
  const stats = useRef({ turns: 0, firstTry: 0, xp: 0 });
  const counter = useRef(0);

  const advance = useCallback(async () => {
    const step = await partner.next();
    for (const line of step.partnerLines) {
      speakQueued(line.text, language.speechTag);
      setMessages(m => [...m, { id: `m${counter.current++}`, from: 'partner', expression: line }]);
    }
    setPrompt(step.prompt);
    setMissedThisTurn(false);
    setHint(null);
    if (!step.prompt) setDone(true);
  }, [partner, language.speechTag]);

  useEffect(() => () => stopSpeaking(), []);

  const submit = useCallback(async (heard: string[], spoken: boolean) => {
    if (!prompt) return;
    const result = await partner.answer(heard);
    if (result.accepted) {
      feedbackSuccess();
      stats.current.turns++;
      if (!missedThisTurn) {
        stats.current.firstTry++;
        stats.current.xp += XP.roleplayTurn;
        earn(XP.roleplayTurn);
      }
      setMessages(m => [...m, {
        id: `m${counter.current++}`, from: 'learner', expression: prompt.expected, score: spoken ? result.score : undefined,
      }]);
      rec.reset();
      await advance();
    } else {
      feedbackError();
      setMissedThisTurn(true);
      setHint(`${t.heardButWrong} ${t.hint} «${prompt.expected.concept.meaning[meaningLang]}»`);
    }
  }, [prompt, partner, missedThisTurn, earn, rec, advance, t, meaningLang]);

  // A final transcript from the microphone counts as an answer.
  useEffect(() => {
    if (rec.status === 'done' && rec.alternatives.length) submit(rec.alternatives, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec.status, rec.alternatives]);

  const theme = situationTheme[lesson.situation.id];

  const list = (
    <View>
      <Card style={{ marginTop: 8 }}>
        <Text style={[st.intro, align]}>{t.roleplayIntro}</Text>
        <Pressable onPress={() => setShowMeanings(v => !v)} style={st.toggle} hitSlop={8}>
          <Icon name={showMeanings ? 'eye-off' : 'eye'} size={15} color={colors.goldDark} />
          <Text style={st.toggleText}>{showMeanings ? t.hideMeaning : t.showMeaning}</Text>
        </Pressable>
      </Card>
      {messages.map(m => {
        const mine = m.from === 'learner';
        return (
          <FadeIn key={m.id} style={[st.row, mine ? st.rowMine : st.rowTheirs]}>
            {!mine ? (
              <View style={[st.avatar, { backgroundColor: theme.gradient[0] }]}><Icon name={theme.icon} size={16} color="#fff" /></View>
            ) : null}
            <View style={[st.bubble, mine ? st.mine : st.theirs]}>
              <Text style={[st.text, mine && st.textMine, textDirection(language.rtl)]}>{m.expression.text}</Text>
              {m.expression.transliteration ? (
                <Text style={[st.translit, mine && st.translitMine]}>{m.expression.transliteration}</Text>
              ) : null}
              {showMeanings ? (
                <Text style={[st.meaning, mine && st.meaningMine, textDirection(meaningLang === 'fa')]}>
                  {m.expression.concept.meaning[meaningLang]}
                </Text>
              ) : null}
              <View style={st.bubbleFooter}>
                <ListenButton text={m.expression.text} languageTag={language.speechTag} compact light={!mine} onDark={mine} />
                {m.score !== undefined ? <Text style={st.score}>🎙 {m.score}%</Text> : null}
              </View>
            </View>
          </FadeIn>
        );
      })}
    </View>
  );

  let controls: React.ReactNode;
  if (!started) {
    controls = <PrimaryButton label={t.start2} icon="chatbubbles" onPress={() => { setStarted(true); feedbackTap(); advance(); }} />;
  } else if (done) {
    const { turns, firstTry, xp } = stats.current;
    controls = (
      <View>
        <Text style={st.doneTitle}>🎉 {t.conversationDone}</Text>
        <Text style={st.doneSub}>{firstTry}/{turns} {t.firstTry}</Text>
        <PrimaryButton label={t.finish} onPress={() => onFinish({ correct: firstTry, total: turns, xp })} />
      </View>
    );
  } else if (prompt) {
    controls = (
      <View>
        <Text style={[st.yourTurn, align]}>{t.yourTurn}</Text>
        {hint ? <Text style={[st.hint, align]}>{hint}</Text> : null}
        <View style={{ gap: 8, marginTop: 8 }}>
          {prompt.options.map(o => (
            <Pressable
              key={o.key} onPress={() => submit([o.text], false)} accessibilityRole="button"
              style={({ pressed }) => [st.reply, pressed && { opacity: 0.85 }]}
            >
              <Text style={[st.replyText, textDirection(language.rtl)]}>{o.text}</Text>
              {showMeanings ? <Text style={[st.replyMeaning, textDirection(meaningLang === 'fa')]}>{o.concept.meaning[meaningLang]}</Text> : null}
            </Pressable>
          ))}
        </View>
        {rec.status !== 'unavailable' ? (
          <View style={{ marginTop: 6 }}>
            <MicButton
              size={58}
              listening={rec.status === 'listening'}
              onPress={rec.status === 'listening' ? rec.stop : rec.start}
              label={rec.status === 'listening' ? (rec.partial || t.listeningNow) : t.tapToSpeak}
            />
            {rec.status === 'error' ? <Text style={st.hint}>{rec.error === 'no-speech' ? t.noSpeech : rec.error}</Text> : null}
            {rec.status === 'denied' ? <Text style={st.hint}>{t.micDenied}</Text> : null}
          </View>
        ) : null}
      </View>
    );
  }

  return { messages: list, controls: <View style={st.controls}>{controls}</View> };
}

const st = StyleSheet.create({
  intro: { fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  toggleText: { fontSize: 12, fontWeight: '800', color: colors.goldDark },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 12 },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  avatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '82%', borderRadius: 18, padding: 13 },
  mine: { backgroundColor: colors.ink, borderBottomRightRadius: 5 },
  theirs: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 5 },
  text: { fontSize: 17, lineHeight: 25, fontWeight: '700', color: colors.ink },
  textMine: { color: '#fff' },
  translit: { fontSize: 12, fontStyle: 'italic', color: colors.goldDark, marginTop: 3 },
  translitMine: { color: colors.goldLight },
  meaning: { fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 5 },
  meaningMine: { color: '#B9C3CD' },
  bubbleFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  score: { fontSize: 11, fontWeight: '800', color: colors.goldLight },
  controls: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  yourTurn: { fontSize: 13, fontWeight: '900', color: colors.ink },
  hint: { fontSize: 12, lineHeight: 18, color: colors.warning, marginTop: 6, textAlign: 'center' },
  reply: { padding: 12, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  replyText: { fontSize: 15, fontWeight: '700', color: colors.ink },
  replyMeaning: { fontSize: 12, color: colors.muted, marginTop: 2 },
  doneTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  doneSub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 4 },
});
