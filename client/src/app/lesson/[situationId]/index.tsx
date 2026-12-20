import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { isSituationId } from '../../../content/situations';
import { LessonHubScreen } from '../../../features/lesson/LessonHubScreen';

export default function LessonRoute() {
  const { situationId } = useLocalSearchParams<{ situationId: string }>();
  if (!isSituationId(situationId)) return <Redirect href="/" />;
  return <LessonHubScreen situationId={situationId} />;
}
