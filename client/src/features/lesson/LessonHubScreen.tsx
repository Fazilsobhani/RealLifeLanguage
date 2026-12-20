import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FadeIn, GradientIcon, Icon, PrimaryButton, ProgressBar, Screen, SectionHeader } from '../../components/ui';
import { getLesson } from '../../content/repository';
import type { SituationId } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { ACTIVITIES, progressKey } from '../../state/model';
import { activityIcon, colors, radius, shadow, situationTheme } from '../../theme';
import { activityDescription, activityTitle } from './activityMeta';

export function LessonHubScreen({ situationId }: { situationId: SituationId }) {
  const { state } = useAppState();
  const { t, ui, align, num, rtl } = useI18n();
  const lesson = getLesson(situationId, state.learningLanguage);
  const { situation, language } = lesson;
  const theme = situationTheme[situationId];

  const results = ACTIVITIES.map(a => state.progress[progressKey(language.id, situationId, a)]);
  const doneCount = results.filter(r => r?.passed).length;
  const nextIndex = results.findIndex(r => !r?.passed);
  const next = ACTIVITIES[nextIndex === -1 ? 0 : nextIndex];
  const open = (activity: string) =>
    router.push({ pathname: '/lesson/[situationId]/[activity]', params: { situationId, activity } });

  return (
    <Screen back title={situation.title[ui]}>
      <FadeIn>
        <LinearGradient colors={theme.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.hero}>
          <View style={st.heroTop}>
            <View style={st.heroIcon}><Icon name={theme.icon} size={30} color="#fff" /></View>
            <View style={st.levelPill}><Text style={st.levelText}>{situation.level} · {language.native}</Text></View>
          </View>
          <Text style={[st.heroTitle, align]}>{situation.title[ui]}</Text>
          <Text style={[st.heroDesc, align]}>{situation.description[ui]}</Text>
          <View style={st.heroProgress}>
            <View style={{ flex: 1 }}><ProgressBar value={doneCount / ACTIVITIES.length} dark color="#fff" /></View>
            <Text style={st.heroCount}>{num(doneCount)}/{num(ACTIVITIES.length)}</Text>
          </View>
        </LinearGradient>
      </FadeIn>

      <View style={st.objectives}>
        <Text style={[st.objectivesTitle, align]}>{t.objectives}</Text>
        {situation.objectives.map(o => (
          <View key={o.en} style={st.objectiveRow}>
            <Icon name="checkmark-circle" size={16} color={theme.gradient[0]} />
            <Text style={[st.objective, align]}>{o[ui]}</Text>
          </View>
        ))}
      </View>

      <SectionHeader title={doneCount === ACTIVITIES.length ? `✓ ${t.lessonComplete}` : t.continueLearning} />
      {ACTIVITIES.map((a, i) => {
        const r = results[i];
        const isNext = a === next && doneCount < ACTIVITIES.length;
        return (
          <FadeIn key={a} delay={60 * i}>
            <Pressable
              onPress={() => open(a)} accessibilityRole="button" accessibilityLabel={activityTitle(t, a)}
              style={({ pressed }) => [st.activity, isNext && st.activityNext, pressed && { opacity: 0.9 }]}
            >
              <GradientIcon name={activityIcon[a]} gradient={r?.passed ? [colors.success, '#5BBE8C'] : theme.gradient} />
              <View style={{ flex: 1 }}>
                <Text style={[st.activityTitle, align]}>{num(i + 1)}. {activityTitle(t, a)}</Text>
                <Text style={[st.activityDesc, align]}>{activityDescription(t, a)}</Text>
              </View>
              {r ? (
                <View style={{ alignItems: 'center' }}>
                  <Icon name={r.passed ? 'checkmark-circle' : 'refresh'} size={22} color={r.passed ? colors.success : colors.warning} />
                  {a !== 'phrases' ? <Text style={st.best}>{num(r.bestCorrect)}/{num(r.total)}</Text> : null}
                </View>
              ) : (
                <Icon name={rtl ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.faint} />
              )}
            </Pressable>
          </FadeIn>
        );
      })}

      <PrimaryButton
        label={`${t.startNext}: ${activityTitle(t, next)}`} icon={activityIcon[next]}
        onPress={() => open(next)} style={{ marginTop: 16 }}
      />
    </Screen>
  );
}

const st = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: 20, marginTop: 6, ...shadow },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  levelPill: { backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  levelText: { color: '#fff', fontWeight: '900', fontSize: 12 },
  heroTitle: { fontSize: 28, fontWeight: '900', color: '#fff', marginTop: 16 },
  heroDesc: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  heroProgress: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  heroCount: { color: '#fff', fontWeight: '900', fontSize: 13 },
  objectives: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, marginTop: 14, gap: 6 },
  objectivesTitle: { fontSize: 12, fontWeight: '900', color: colors.ink, marginBottom: 2 },
  objectiveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  objective: { flex: 1, fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  activity: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: 10,
  },
  activityNext: { borderColor: colors.gold, borderWidth: 1.8, backgroundColor: '#FFFCF6' },
  activityTitle: { fontSize: 15, fontWeight: '900', color: colors.ink },
  activityDesc: { fontSize: 12, color: colors.muted, marginTop: 2 },
  best: { fontSize: 10, fontWeight: '800', color: colors.muted, marginTop: 2 },
});
