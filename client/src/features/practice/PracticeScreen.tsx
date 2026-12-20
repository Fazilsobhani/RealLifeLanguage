import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FadeIn, GradientIcon, Icon, ProgressRing, Screen, SectionHeader } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { dayKey } from '../../state/model';
import { colors, radius, shadow, type IconName } from '../../theme';

type Mode = 'review' | 'listen' | 'speak' | 'talk';

export function PracticeScreen() {
  const { state } = useAppState();
  const { t, align, num, rtl } = useI18n();
  const language = getLanguage(state.learningLanguage);
  const mistakes = state.mistakes.filter(k => k.startsWith(`${language.id}:`)).length;
  const today = state.daily[dayKey()] ?? 0;

  const items: { mode: Mode; icon: IconName; gradient: [string, string]; title: string; desc: string; disabled?: boolean }[] = [
    { mode: 'review', icon: 'refresh', gradient: ['#C0503A', '#E58A63'], title: t.reviewTitle,
      desc: mistakes ? `${num(mistakes)} ${t.reviewDesc}` : t.reviewEmpty, disabled: mistakes === 0 },
    { mode: 'listen', icon: 'headset', gradient: ['#3C6FB4', '#6E9FE3'], title: t.mixListen, desc: t.mixListenDesc },
    { mode: 'speak', icon: 'mic', gradient: ['#C9A05A', '#A57A33'], title: t.mixSpeak, desc: t.mixSpeakDesc },
    { mode: 'talk', icon: 'chatbubbles', gradient: ['#1F8A8A', '#4FC4B6'], title: t.mixTalk, desc: t.mixTalkDesc },
  ];

  return (
    <Screen>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={[st.title, align]}>{t.practiceTitle}</Text>
          <Text style={[st.sub, align]}>{t.practiceSub} {language.native}</Text>
        </View>
        <ProgressRing value={today / state.dailyGoal} size={70} stroke={7} color={colors.gold} track="#E8E3D8">
          <Text style={st.ringValue}>{num(today)}</Text>
          <Text style={st.ringLabel}>/{num(state.dailyGoal)}</Text>
        </ProgressRing>
      </View>

      <SectionHeader title="" />
      {items.map((item, i) => (
        <FadeIn key={item.mode} delay={60 * i}>
          <Pressable
            disabled={item.disabled}
            onPress={() => router.push({ pathname: '/drill/[mode]', params: { mode: item.mode } })}
            style={({ pressed }) => [st.item, item.disabled && { opacity: 0.55 }, pressed && { opacity: 0.9 }]}
            accessibilityRole="button" accessibilityLabel={item.title}
          >
            <GradientIcon name={item.icon} gradient={item.gradient} size={52} iconSize={26} />
            <View style={{ flex: 1 }}>
              <Text style={[st.itemTitle, align]}>{item.title}</Text>
              <Text style={[st.itemDesc, align]}>{item.desc}</Text>
            </View>
            <Icon name={rtl ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.faint} />
          </Pressable>
        </FadeIn>
      ))}
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
  title: { fontSize: 28, fontWeight: '900', color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4 },
  ringValue: { fontSize: 16, fontWeight: '900', color: colors.ink },
  ringLabel: { fontSize: 9, fontWeight: '800', color: colors.muted },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: 12, ...shadow,
  },
  itemTitle: { fontSize: 16, fontWeight: '900', color: colors.ink },
  itemDesc: { fontSize: 12, color: colors.muted, marginTop: 3 },
});
