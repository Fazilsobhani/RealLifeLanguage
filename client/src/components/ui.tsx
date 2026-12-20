import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated, Pressable, ScrollView, StyleSheet, Text, View,
  type ScrollViewInstance, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import type { Register } from '../content/types';
import { REGISTER_LABELS } from '../i18n/strings';
import { useI18n } from '../i18n/useI18n';
import { speak } from '../services/speech';
import { colors, layout, radius, shadow, type IconName } from '../theme';

export function Icon({ name, size = 20, color = colors.ink, style }: {
  name: IconName; size?: number; color?: string; style?: StyleProp<TextStyle>;
}) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}

/** Page wrapper: safe area, header and a centred scrollable column. */
export function Screen({ children, back = false, title, footer, stickToBottom = false }: {
  children: React.ReactNode; back?: boolean; title?: string; footer?: React.ReactNode; stickToBottom?: boolean;
}) {
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <SafeAreaView style={s.safe} edges={back ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
      <Header back={back} title={title} />
      <ScrollView
        ref={scroll} contentContainerStyle={s.page} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        onContentSizeChange={stickToBottom ? () => scroll.current?.scrollToEnd({ animated: true }) : undefined}
      >
        {children}
      </ScrollView>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

function Header({ back, title }: { back: boolean; title?: string }) {
  const { t, rtl } = useI18n();
  return (
    <View style={s.headerWrap}>
      <View style={s.header}>
        {back ? (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button" accessibilityLabel={t.back} hitSlop={10} style={s.iconButton}
          >
            <Icon name={rtl ? 'arrow-forward' : 'arrow-back'} size={20} color={colors.goldDark} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          {title ? (
            <Text style={s.headerTitle} numberOfLines={1}>{title}</Text>
          ) : (
            <>
              <Text style={s.brand}>REAL LIFE <Text style={s.brandGold}>LANGUAGE</Text></Text>
              <Text style={s.tagline}>{t.tagline}</Text>
            </>
          )}
        </View>
        <Pressable
          onPress={() => router.push('/settings')} accessibilityRole="button"
          accessibilityLabel={t.settings} hitSlop={10} style={s.iconButton}
        >
          <Icon name="settings-outline" size={19} color={colors.goldDark} />
        </Pressable>
      </View>
    </View>
  );
}

export function PrimaryButton({ label, onPress, secondary = false, disabled = false, icon, style }: {
  label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const { rtl } = useI18n();
  const content = (
    <>
      {icon ? <Icon name={icon} size={19} color={secondary ? '#735B2D' : colors.goldLight} /> : null}
      <Text style={[s.buttonText, secondary && s.buttonTextSecondary]} numberOfLines={2}>{label}</Text>
      <Icon name={rtl ? 'arrow-back' : 'arrow-forward'} size={19} color={secondary ? '#735B2D' : colors.goldLight} />
    </>
  );
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }}
      style={({ pressed }) => [s.buttonOuter, disabled && s.disabled, pressed && s.pressed, style]}
    >
      {secondary ? (
        <View style={[s.button, s.buttonSecondary]}>{content}</View>
      ) : (
        <LinearGradient colors={colors.navyGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.button}>
          {content}
        </LinearGradient>
      )}
    </Pressable>
  );
}

export function ProgressBar({ value, dark = false, color = colors.goldLight }: { value: number; dark?: boolean; color?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={[s.track, dark && s.trackDark]}>
      <View style={[s.fill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function ProgressRing({ value, size = 64, stroke = 6, color = colors.goldLight, track = 'rgba(255,255,255,0.16)', children }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - v)} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function GradientIcon({ name, gradient, size = 44, iconSize = 22 }: {
  name: IconName; gradient: readonly [string, string]; size?: number; iconSize?: number;
}) {
  return (
    <LinearGradient
      colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={name} size={iconSize} color="#fff" />
    </LinearGradient>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function RegisterBadge({ register }: { register: Register }) {
  const { ui } = useI18n();
  const warn = register === 'vulgar' || register === 'offensive';
  return (
    <View style={[s.badge, warn && s.badgeWarn]}>
      <Text style={[s.badgeText, warn && s.badgeTextWarn]}>{REGISTER_LABELS[ui][register]}</Text>
    </View>
  );
}

export function ListenButton({ text, languageTag, compact = false, light = false, onDark = false }: {
  text: string; languageTag: string; compact?: boolean; light?: boolean; onDark?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={() => speak(text, languageTag)} accessibilityRole="button" accessibilityLabel={t.listen}
      style={({ pressed }) => [s.listen, compact && s.listenCompact, light && s.listenLight, onDark && s.listenOnDark, pressed && s.pressed]} hitSlop={6}
    >
      <Icon name="volume-high" size={compact ? 15 : 17} color={light ? colors.ink : '#fff'} />
      {compact ? null : <Text style={[s.listenText, light && { color: colors.ink }]}>{t.listen}</Text>}
    </Pressable>
  );
}

export function SectionHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const { align } = useI18n();
  return (
    <View style={s.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={[s.sectionTitle, align]}>{title}</Text>
        {subtitle ? <Text style={[s.sectionSub, align]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** Gentle fade-and-rise entrance for cards. */
export function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 380, delay, useNativeDriver: true }).start();
  }, [anim, delay]);
  return (
    <Animated.View
      style={[style, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

export const shared = StyleSheet.create({
  eyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 1.6, color: colors.gold, marginBottom: 8 },
  smallGold: { fontSize: 11, color: colors.goldDark, fontWeight: '900', letterSpacing: 0.6 },
  muted: { fontSize: 13, color: colors.muted, lineHeight: 20 },
  h1: { fontSize: 26, fontWeight: '900', color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center' },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  page: { width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: layout.gutter, paddingBottom: 40 },
  footer: {
    width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: layout.gutter,
    paddingTop: 6, paddingBottom: 12, backgroundColor: colors.background,
  },
  headerWrap: { backgroundColor: colors.background },
  header: {
    width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: layout.gutter, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58,
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: colors.ink },
  brand: { fontSize: 16, fontWeight: '900', letterSpacing: 1.1, color: colors.ink },
  brandGold: { color: colors.gold },
  tagline: { fontSize: 11, color: colors.muted, marginTop: 2 },
  iconButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  buttonOuter: { marginTop: 10, borderRadius: radius.md, ...shadow },
  button: {
    minHeight: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 18, paddingVertical: 12,
  },
  buttonSecondary: { backgroundColor: '#F3EDE0', borderWidth: 1, borderColor: '#DCC9A0' },
  buttonText: { flex: 1, fontSize: 15, fontWeight: '900', color: '#fff' },
  buttonTextSecondary: { color: '#735B2D' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  track: { height: 6, backgroundColor: '#E6E2DA', borderRadius: 6, overflow: 'hidden' },
  trackDark: { backgroundColor: 'rgba(255,255,255,0.16)' },
  fill: { height: 6, borderRadius: 6 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 18, ...shadow },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, backgroundColor: colors.surfaceCool, alignSelf: 'flex-start' },
  badgeWarn: { backgroundColor: colors.warningWash },
  badgeText: { fontSize: 10, fontWeight: '800', color: '#5C6B7A' },
  badgeTextWarn: { color: colors.warning },
  listen: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 22, backgroundColor: colors.ink, alignSelf: 'flex-start',
  },
  listenCompact: { paddingHorizontal: 9, paddingVertical: 6 },
  listenLight: { backgroundColor: colors.goldWash },
  listenOnDark: { backgroundColor: 'rgba(255,255,255,0.16)' },
  listenText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 22, marginBottom: 12, gap: 10 },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: colors.ink },
  sectionSub: { fontSize: 12, color: colors.muted, marginTop: 3 },
});
