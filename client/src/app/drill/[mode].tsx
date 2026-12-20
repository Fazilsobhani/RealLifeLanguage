import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { PracticeSessionScreen, type PracticeMode } from '../../features/practice/PracticeSessionScreen';

const MODES: PracticeMode[] = ['review', 'listen', 'speak', 'talk'];

export default function DrillRoute() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  if (!MODES.includes(mode as PracticeMode)) return <Redirect href="/" />;
  return <PracticeSessionScreen key={mode} mode={mode as PracticeMode} />;
}
