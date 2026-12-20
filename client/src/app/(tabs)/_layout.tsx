import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import type { ColorValue } from 'react-native';
import { useI18n } from '../../i18n/useI18n';
import { colors } from '../../theme';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export default function TabsLayout() {
  const { t } = useI18n();
  const icon = (name: IoniconName) =>
    ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.goldDark,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '800', marginBottom: 6 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabLearn, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="practice" options={{ title: t.tabPractice, tabBarIcon: icon('barbell') }} />
      <Tabs.Screen name="saved" options={{ title: t.tabSaved, tabBarIcon: icon('bookmark') }} />
      <Tabs.Screen name="profile" options={{ title: t.tabProfile, tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
