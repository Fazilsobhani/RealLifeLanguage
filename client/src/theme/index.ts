import type { SituationId } from '../content/types';
import type { ActivityId } from '../state/model';

export const colors = {
  background: '#F6F4EF',
  surface: '#FFFFFF',
  surfaceMuted: '#F4EFE4',
  surfaceCool: '#EDF2F6',
  ink: '#14243A',
  inkSoft: '#3E4B59',
  muted: '#7F8690',
  faint: '#A0A3A8',
  border: '#E8E3D8',
  gold: '#B38A42',
  goldDark: '#9C722C',
  goldLight: '#D9B776',
  goldWash: '#F8F0E1',
  success: '#2F8A5B',
  successWash: '#E7F4EC',
  warning: '#B5562B',
  warningWash: '#FDF0E8',
  navyGradient: ['#14243A', '#233F63'] as const,
  goldGradient: ['#C9A05A', '#A57A33'] as const,
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 26 };
export const layout = { maxWidth: 760, gutter: 20 };

export const shadow = {
  shadowColor: '#14243A',
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export type IconName =
  | 'restaurant' | 'bag-handle' | 'briefcase' | 'school' | 'train' | 'people' | 'business' | 'medkit'
  | 'book' | 'headset' | 'mic' | 'chatbubbles' | 'checkmark-done' | 'flame' | 'trophy' | 'star'
  | 'settings-outline' | 'arrow-back' | 'arrow-forward' | 'volume-high' | 'play' | 'refresh'
  | 'bookmark' | 'bookmark-outline' | 'home' | 'barbell' | 'person' | 'sparkles' | 'checkmark-circle'
  | 'close-circle' | 'mic-off' | 'stop' | 'eye' | 'eye-off' | 'cloud-download' | 'language' | 'flag'
  | 'chevron-forward' | 'chevron-back' | 'lock-closed' | 'shuffle' | 'search' | 'close' | 'speedometer';

export const situationTheme: Record<SituationId, { icon: IconName; gradient: readonly [string, string] }> = {
  restaurant: { icon: 'restaurant', gradient: ['#E07A3F', '#F3A867'] },
  shopping: { icon: 'bag-handle', gradient: ['#C2477E', '#E884AD'] },
  work: { icon: 'briefcase', gradient: ['#3C6FB4', '#6E9FE3'] },
  university: { icon: 'school', gradient: ['#6A4FB6', '#9E86E6'] },
  travel: { icon: 'train', gradient: ['#1F8A8A', '#4FC4B6'] },
  social: { icon: 'people', gradient: ['#C9921A', '#EDC453'] },
  public: { icon: 'business', gradient: ['#4F5D75', '#8494AE'] },
  health: { icon: 'medkit', gradient: ['#2E9E6A', '#62CD97'] },
};

export const activityIcon: Record<ActivityId, IconName> = {
  phrases: 'book',
  listen: 'headset',
  speak: 'mic',
  roleplay: 'chatbubbles',
  quiz: 'checkmark-done',
};
