import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { isSituationId } from '../../../content/situations';
import { ActivityScreen } from '../../../features/lesson/ActivityScreen';
import { isActivityId } from '../../../features/lesson/activityMeta';

export default function ActivityRoute() {
  const { situationId, activity } = useLocalSearchParams<{ situationId: string; activity: string }>();
  if (!isSituationId(situationId) || !isActivityId(activity)) return <Redirect href="/" />;
  return <ActivityScreen key={`${situationId}:${activity}`} situationId={situationId} activity={activity} />;
}
