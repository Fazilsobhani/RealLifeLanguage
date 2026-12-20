import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CountryFlag } from '../../components/CountryFlag';
import { FadeIn, GradientIcon, Icon, ProgressBar, ProgressRing, Screen, SectionHeader, shared } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import { listLanguages, listSituations } from '../../content/repository';
import type { SituationId } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { ACTIVITIES, dayKey, levelFor, progressKey, streak } from '../../state/model';
import { colors, radius, shadow, situationTheme } from '../../theme';

export function HomeScreen() {
  const { state, dispatch } = useAppState();
  const { t, ui, align, num, rtl } = useI18n();
  const [query, setQuery] = useState('');

  const languages = listLanguages();
  const situations = listSituations();
  const current = getLanguage(state.learningLanguage);
  const today = state.daily[dayKey()] ?? 0;
  const days = streak(state.daily);
  const lvl = levelFor(state.xp);

  const activitiesDone = (id: SituationId) =>
    ACTIVITIES.filter(a => state.progress[progressKey(state.learningLanguage, id, a)]?.passed).length;
  const lessonDone = (id: SituationId) => !!state.progress[progressKey(state.learningLanguage, id, 'quiz')]?.passed;
  const nextLesson = situations.find(s => !lessonDone(s.id));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return situations;
    return situations.filter(s => [s.title.en, s.title.fa, s.description.en, s.description.fa].join(' ').toLowerCase().includes(q));
  }, [query, situations]);

  const openLesson = (situationId: SituationId) =>
    router.push({ pathname: '/lesson/[situationId]', params: { situationId } });

  return (
    <Screen>
      <FadeIn>
        <LinearGradient colors={colors.navyGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.hero}>
          <View style={st.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={[st.greeting, align]}>{t.greeting}</Text>
              <View style={[st.stats, rtl && { flexDirection: 'row-reverse' }]}>
                <View style={st.stat}><Text style={st.statIcon}>🔥</Text><Text style={st.statValue}>{num(days)}</Text><Text style={st.statLabel}>{t.streakDays}</Text></View>
                <View style={st.stat}><Icon name="trophy" size={16} color={colors.goldLight} /><Text style={st.statValue}>{num(lvl.level)}</Text><Text style={st.statLabel}>{t.level}</Text></View>
              </View>
              <View style={{ marginTop: 12 }}>
                <ProgressBar value={lvl.current / lvl.next} dark />
                <Text style={[st.levelText, align]}>{num(lvl.current)} / {num(lvl.next)} {t.xp}</Text>
              </View>
            </View>
            <ProgressRing value={today / state.dailyGoal} size={92} stroke={8}>
              <Text style={st.ringValue}>{num(today)}</Text>
              <Text style={st.ringLabel}>/{num(state.dailyGoal)} {t.xp}</Text>
              <Text style={st.ringLabel}>{t.todayGoal}</Text>
            </ProgressRing>
          </View>
        </LinearGradient>
      </FadeIn>

      <SectionHeader title={t.chooseLanguage} subtitle={`${current.native} · ${current.variety[ui]}`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.langRow}>
        {languages.map(l => {
          const selected = l.id === state.learningLanguage;
          return (
            <Pressable
              key={l.id} onPress={() => dispatch({ type: 'setLearningLanguage', language: l.id })}
              style={[st.langChip, selected && st.langChipSelected]}
              accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={l.name}
            >
              <CountryFlag id={l.id} width={34} />
              <Text style={[st.langName, selected && { color: colors.goldDark }]}>{l.native}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {nextLesson ? (
        <FadeIn delay={80}>
          <Pressable onPress={() => openLesson(nextLesson.id)} style={({ pressed }) => [st.continueCard, pressed && { opacity: 0.92 }]}>
            <LinearGradient colors={situationTheme[nextLesson.id].gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.continueInner}>
              <View style={{ flex: 1 }}>
                <Text style={[st.continueEyebrow, align]}>{t.continueLearning.toUpperCase()}</Text>
                <Text style={[st.continueTitle, align]}>{nextLesson.title[ui]}</Text>
                <View style={{ marginTop: 10 }}>
                  <ProgressBar value={activitiesDone(nextLesson.id) / ACTIVITIES.length} dark color="#fff" />
                </View>
                <Text style={[st.continueMeta, align]}>{num(activitiesDone(nextLesson.id))}/{num(ACTIVITIES.length)} {t.activitiesDone}</Text>
              </View>
              <View style={st.playBubble}><Icon name="play" size={26} color={situationTheme[nextLesson.id].gradient[0]} /></View>
            </LinearGradient>
          </Pressable>
        </FadeIn>
      ) : (
        <View style={st.allDone}><Text style={[shared.muted, align]}>🏆 {t.allDone}</Text></View>
      )}

      <SectionHeader title={t.situationsTitle} subtitle={t.situationsSub} />
      <View style={st.searchBox}>
        <Icon name="search" size={18} color={colors.faint} />
        <TextInput
          value={query} onChangeText={setQuery} placeholder={t.search} placeholderTextColor={colors.faint}
          style={[st.searchInput, rtl && { textAlign: 'right' }]} accessibilityLabel={t.search}
        />
        {query ? <Pressable onPress={() => setQuery('')} hitSlop={8}><Icon name="close" size={18} color={colors.faint} /></Pressable> : null}
      </View>

      <View style={st.grid}>
        {filtered.map((s, i) => {
          const done = activitiesDone(s.id);
          const complete = lessonDone(s.id);
          return (
            <FadeIn key={s.id} delay={40 * i} style={st.cell}>
              <Pressable
                onPress={() => openLesson(s.id)} accessibilityRole="button" accessibilityLabel={s.title[ui]}
                style={({ pressed }) => [st.card, pressed && { transform: [{ scale: 0.98 }] }]}
              >
                <View style={st.cardTop}>
                  <GradientIcon name={situationTheme[s.id].icon} gradient={situationTheme[s.id].gradient} />
                  {complete
                    ? <Icon name="checkmark-circle" size={22} color={colors.success} />
                    : <Text style={st.levelTag}>{s.level}</Text>}
                </View>
                <Text style={[st.cardTitle, align]} numberOfLines={1}>{s.title[ui]}</Text>
                <Text style={[st.cardDesc, align]} numberOfLines={2}>{s.description[ui]}</Text>
                <View style={{ marginTop: 10 }}>
                  <ProgressBar value={done / ACTIVITIES.length} color={situationTheme[s.id].gradient[0]} />
                </View>
                <View style={st.cardMetaRow}>
                  <Text style={st.cardMeta}>{num(done)}/{num(ACTIVITIES.length)} {t.activitiesDone}</Text>
                  <Text style={st.cardMeta}>{num(s.minutes)} {t.minutes}</Text>
                </View>
              </Pressable>
            </FadeIn>
          );
        })}
      </View>
      {filtered.length === 0 ? <Text style={[shared.muted, { padding: 14 }, align]}>{t.noResults}</Text> : null}
    </Screen>
  );
}

const st = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: 20, marginTop: 6, ...shadow },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  greeting: { fontSize: 20, fontWeight: '900', color: '#fff' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  statIcon: { fontSize: 14 },
  statValue: { color: '#fff', fontWeight: '900', fontSize: 15 },
  statLabel: { color: '#B9C3CD', fontSize: 11, fontWeight: '700' },
  levelText: { color: '#B9C3CD', fontSize: 11, marginTop: 5, fontWeight: '700' },
  ringValue: { color: '#fff', fontSize: 20, fontWeight: '900' },
  ringLabel: { color: '#B9C3CD', fontSize: 9, fontWeight: '800' },
  langRow: { gap: 10, paddingVertical: 4, paddingRight: 4 },
  langChip: {
    alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, minWidth: 74,
  },
  langChipSelected: { borderColor: colors.gold, backgroundColor: colors.goldWash },
  langName: { fontSize: 12, fontWeight: '800', color: colors.inkSoft },
  continueCard: { marginTop: 18, borderRadius: radius.xl, ...shadow },
  continueInner: { borderRadius: radius.xl, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  continueEyebrow: { color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  continueTitle: { color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 },
  continueMeta: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '800', marginTop: 6 },
  playBubble: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  allDone: { marginTop: 16, padding: 16, borderRadius: radius.lg, backgroundColor: colors.successWash },
  searchBox: {
    height: 46, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, paddingVertical: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: '47%', flexGrow: 1, minWidth: 150, maxWidth: '50%' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14, ...shadow },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  levelTag: { fontSize: 11, fontWeight: '900', color: colors.goldDark, backgroundColor: colors.goldWash, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
  cardTitle: { fontSize: 15, fontWeight: '900', color: colors.ink },
  cardDesc: { fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 3, minHeight: 34 },
  cardMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  cardMeta: { fontSize: 10, fontWeight: '800', color: colors.muted },
});
