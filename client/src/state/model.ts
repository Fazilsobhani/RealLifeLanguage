import { isLanguageId } from '../content/languages';
import type { InterfaceLanguageId, LanguageId, SituationId } from '../content/types';

/** The five activities inside every lesson. */
export type ActivityId = 'phrases' | 'listen' | 'speak' | 'roleplay' | 'quiz';
export const ACTIVITIES: ActivityId[] = ['phrases', 'listen', 'speak', 'roleplay', 'quiz'];

export type ActivityResult = {
  bestCorrect: number;
  total: number;
  passed: boolean;
  completedAt: string;
};

export type AppState = {
  version: 2;
  learningLanguage: LanguageId;
  interfaceLanguage: InterfaceLanguageId;
  /** Keyed by `${language}:${situation}:${activity}`. */
  progress: Record<string, ActivityResult>;
  /** Expression keys: `${language}:${conceptId}`. */
  saved: string[];
  /** Expressions answered wrongly, for the review session. */
  mistakes: string[];
  xp: number;
  /** XP earned per local day, keyed `YYYY-MM-DD`. */
  daily: Record<string, number>;
  dailyGoal: number;
};

export const DAILY_GOALS = [20, 50, 100] as const;

export const initialState: AppState = {
  version: 2,
  learningLanguage: 'it',
  interfaceLanguage: 'en',
  progress: {},
  saved: [],
  mistakes: [],
  xp: 0,
  daily: {},
  dailyGoal: 50,
};

/** XP rewards, kept in one place so they are easy to tune. */
export const XP = {
  phraseViewed: 2,
  listenCorrect: 5,
  speakGreat: 10,
  speakClose: 5,
  roleplayTurn: 5,
  quizCorrect: 10,
  reviewCorrect: 8,
} as const;

export type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'setLearningLanguage'; language: LanguageId }
  | { type: 'setInterfaceLanguage'; language: InterfaceLanguageId }
  | { type: 'setDailyGoal'; goal: number }
  | { type: 'toggleSaved'; key: string }
  | { type: 'earnXp'; amount: number; day: string }
  | { type: 'addMistake'; key: string }
  | { type: 'clearMistake'; key: string }
  | {
      type: 'recordActivity'; language: LanguageId; situation: SituationId; activity: ActivityId;
      correct: number; total: number; passed: boolean;
    }
  | { type: 'resetProgress' };

export const progressKey = (language: LanguageId, situation: SituationId, activity: ActivityId) =>
  `${language}:${situation}:${activity}`;

/** Local calendar day as `YYYY-MM-DD`. */
export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Consecutive days with activity, counting back from today.
 * If nothing has been done today yet, the streak from yesterday still counts.
 */
export function streak(daily: Record<string, number>, today = new Date()): number {
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!daily[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (daily[dayKey(cursor)] > 0) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** Levels grow a little slower each time: 100, 250, 450, 700 XP… */
export function levelFor(xp: number): { level: number; current: number; next: number } {
  let level = 1;
  let floor = 0;
  let step = 100;
  while (xp >= floor + step) {
    floor += step;
    level++;
    step += 50;
  }
  return { level, current: xp - floor, next: step };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return action.state;
    case 'setLearningLanguage':
      return { ...state, learningLanguage: action.language };
    case 'setInterfaceLanguage':
      return { ...state, interfaceLanguage: action.language };
    case 'setDailyGoal':
      return { ...state, dailyGoal: action.goal };
    case 'toggleSaved':
      return {
        ...state,
        saved: state.saved.includes(action.key)
          ? state.saved.filter(k => k !== action.key)
          : [...state.saved, action.key],
      };
    case 'earnXp':
      if (action.amount <= 0) return state;
      return {
        ...state,
        xp: state.xp + action.amount,
        daily: { ...state.daily, [action.day]: (state.daily[action.day] ?? 0) + action.amount },
      };
    case 'addMistake':
      return state.mistakes.includes(action.key) ? state : { ...state, mistakes: [...state.mistakes, action.key] };
    case 'clearMistake':
      return { ...state, mistakes: state.mistakes.filter(k => k !== action.key) };
    case 'recordActivity': {
      const key = progressKey(action.language, action.situation, action.activity);
      const previous = state.progress[key];
      return {
        ...state,
        progress: {
          ...state.progress,
          [key]: {
            bestCorrect: Math.max(previous?.bestCorrect ?? 0, action.correct),
            total: action.total,
            passed: (previous?.passed ?? false) || action.passed,
            completedAt: new Date().toISOString(),
          },
        },
      };
    }
    case 'resetProgress':
      return { ...state, progress: {}, saved: [], mistakes: [], xp: 0, daily: {} };
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const stringList = (v: unknown) => (Array.isArray(v) ? v.filter((k): k is string => typeof k === 'string') : []);

/** Accepts whatever was stored (any version) and returns a valid state, never throwing. */
export function migrateState(raw: unknown): AppState {
  if (!isRecord(raw)) return initialState;
  const version = raw.version;
  if (version !== 1 && version !== 2) return initialState;

  const base: AppState = {
    ...initialState,
    learningLanguage: isLanguageId(raw.learningLanguage) ? raw.learningLanguage : initialState.learningLanguage,
    interfaceLanguage: raw.interfaceLanguage === 'fa' || raw.interfaceLanguage === 'en'
      ? raw.interfaceLanguage
      : initialState.interfaceLanguage,
    saved: stringList(raw.saved),
  };

  if (version === 1) {
    // v1 stored only quiz results, keyed `${language}:${situation}`.
    const progress: Record<string, ActivityResult> = {};
    if (isRecord(raw.results)) {
      for (const [key, value] of Object.entries(raw.results)) {
        if (isRecord(value)) progress[`${key}:quiz`] = value as unknown as ActivityResult;
      }
    }
    return { ...base, progress };
  }

  return {
    ...base,
    progress: isRecord(raw.progress) ? (raw.progress as Record<string, ActivityResult>) : {},
    mistakes: stringList(raw.mistakes),
    xp: typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : 0,
    daily: isRecord(raw.daily) ? (raw.daily as Record<string, number>) : {},
    dailyGoal: typeof raw.dailyGoal === 'number' && raw.dailyGoal > 0 ? raw.dailyGoal : initialState.dailyGoal,
  };
}
