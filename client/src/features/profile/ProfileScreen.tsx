import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CountryFlag } from '../../components/CountryFlag';
import { Card, FadeIn, Icon, PrimaryButton, ProgressBar, ProgressRing, Screen, SectionHeader } from '../../components/ui';
import { listLanguages, listSituations } from '../../content/repository';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { DAILY_GOALS, levelFor, progressKey, streak } from '../../state/model';
import { colors, radius } from '../../theme';

export function ProfileScreen() {
  const { state, dispatch } = useAppState();
  const { t, align, num } = useI18n();
  const lvl = levelFor(state.xp);
  const situations = listSituations();
  const languages = listLanguages();
  const completedIn = (lang: string) =>
    situations.filter(s => state.progress[`${lang}:${s.id}:quiz`]?.passed).length;
  const totalDone = languages.reduce((n, l) => n + completedIn(l.id), 0);
  const goalNames = t.goalNames.split('|');

  return (
    <Screen>
      <FadeIn>
        <Card style={st.hero}>
          <ProgressRing value={lvl.current / lvl.next} size={110} stroke={9} color={colors.gold} track="#EEEAE2">
            <Text style={st.levelLabel}>{t.level}</Text>
            <Text style={st.level}>{num(lvl.level)}</Text>
          </ProgressRing>
          <Text style={st.title}>{t.profileTitle}</Text>
          <Text style={st.sub}>{num(lvl.current)} / {num(lvl.next)} {t.xp}</Text>
          <View style={st.stats}>
            <Stat value={`🔥 ${num(streak(state.daily))}`} label={t.streakDays} />
            <Stat value={num(state.xp)} label={t.totalXp} />
            <Stat value={num(totalDone)} label={t.lessonsDone} />
          </View>
        </Card>
      </FadeIn>

      <SectionHeader title={t.dailyGoal} />
      <View style={st.goals}>
        {DAILY_GOALS.map((g, i) => {
          const selected = state.dailyGoal === g;
          return (
            <Pressable
              key={g} onPress={() => dispatch({ type: 'setDailyGoal', goal: g })}
              style={[st.goal, selected && st.goalSelected]} accessibilityRole="radio" accessibilityState={{ selected }}
            >
              <Text style={[st.goalName, selected && { color: colors.goldDark }]}>{goalNames[i]}</Text>
              <Text style={st.goalXp}>{num(g)} {t.xp}</Text>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title={t.byLanguage} />
      <Card style={{ paddingVertical: 6 }}>
        {languages.map((l, i) => {
          const done = completedIn(l.id);
          const selected = l.id === state.learningLanguage;
          return (
            <Pressable
              key={l.id} onPress={() => dispatch({ type: 'setLearningLanguage', language: l.id })}
              style={[st.langRow, i < languages.length - 1 && st.divider]} accessibilityRole="button"
            >
              <CountryFlag id={l.id} width={32} />
              <View style={{ flex: 1 }}>
                <Text style={[st.langName, selected && { color: colors.goldDark }, align]}>{l.native} · {l.name}</Text>
                <View style={{ marginTop: 6 }}><ProgressBar value={done / situations.length} color={colors.gold} /></View>
              </View>
              <Text style={st.langCount}>{num(done)}/{num(situations.length)}</Text>
              {selected ? <Icon name="checkmark-circle" size={18} color={colors.gold} /> : null}
            </Pressable>
          );
        })}
      </Card>

      <PrimaryButton label={t.settings} secondary icon="settings-outline" onPress={() => router.push('/settings')} style={{ marginTop: 18 }} />
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={st.stat}>
      <Text style={st.statValue}>{value}</Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 8, paddingVertical: 24 },
  levelLabel: { fontSize: 10, fontWeight: '900', color: colors.muted, letterSpacing: 1 },
  level: { fontSize: 34, fontWeight: '900', color: colors.ink },
  title: { fontSize: 20, fontWeight: '900', color: colors.ink, marginTop: 12 },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' },
  stat: { flex: 1, alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: radius.md, paddingVertical: 12 },
  statValue: { fontSize: 18, fontWeight: '900', color: colors.ink },
  statLabel: { fontSize: 10, fontWeight: '800', color: colors.muted, marginTop: 2, textAlign: 'center' },
  goals: { flexDirection: 'row', gap: 10 },
  goal: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  goalSelected: { borderColor: colors.gold, backgroundColor: colors.goldWash },
  goalName: { fontSize: 14, fontWeight: '900', color: colors.ink },
  goalXp: { fontSize: 11, color: colors.muted, marginTop: 2, fontWeight: '700' },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: '#F0ECE4' },
  langName: { fontSize: 14, fontWeight: '800', color: colors.ink },
  langCount: { fontSize: 12, fontWeight: '800', color: colors.muted },
});
