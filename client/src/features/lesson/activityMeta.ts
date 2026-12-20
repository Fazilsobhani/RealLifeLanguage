import type { Strings } from '../../i18n/strings';
import type { ActivityId } from '../../state/model';

export function activityTitle(t: Strings, id: ActivityId): string {
  return { phrases: t.phrasesAct, listen: t.listenAct, speak: t.speakAct, roleplay: t.roleplayAct, quiz: t.quizAct }[id];
}

export function activityDescription(t: Strings, id: ActivityId): string {
  return { phrases: t.phrasesDesc, listen: t.listenDesc, speak: t.speakDesc, roleplay: t.roleplayDesc, quiz: t.quizDesc }[id];
}

export function isActivityId(value: unknown): value is ActivityId {
  return value === 'phrases' || value === 'listen' || value === 'speak' || value === 'roleplay' || value === 'quiz';
}
