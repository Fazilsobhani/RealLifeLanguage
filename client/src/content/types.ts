/**
 * RealLifeLanguage content model.
 *
 * The model is concept-based: a situation defines *concepts* (things you say
 * or hear in that situation) once, with their meaning and usage notes in each
 * interface language. Every learning language then supplies its own natural
 * way of expressing each concept. This keeps all ten languages aligned, makes
 * missing translations easy to detect, and lets reviewers work one language
 * file at a time.
 */

/** Languages a person can learn. */
export type LanguageId = 'en' | 'it' | 'ar' | 'es' | 'de' | 'fa' | 'fr' | 'el' | 'zh' | 'hi';

/** Languages the interface, meanings and notes are written in. */
export type InterfaceLanguageId = 'en' | 'fa';

/** A string available in every interface language. */
export type Localized = Record<InterfaceLanguageId, string>;

/** CEFR levels (CONTENT_MODEL.md §3). */
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

/** Speech register (CONTENT_MODEL.md §7). */
export type Register = 'formal' | 'neutral' | 'informal' | 'slang' | 'vulgar' | 'offensive';

/** Whether the learner says this, or needs to understand it when they hear it. */
export type ConceptRole = 'say' | 'hear';

/** Editorial state of a piece of content (CONTENT_MODEL.md §8). */
export type ReviewStatus = 'draft' | 'reviewed';

export type SituationId =
  | 'restaurant'
  | 'shopping'
  | 'work'
  | 'university'
  | 'travel'
  | 'social'
  | 'public'
  | 'health';

export type Language = {
  id: LanguageId;
  name: string;
  native: string;
  /** Country or region the content follows. */
  region: Localized;
  /** Which variety of the language is taught, e.g. colloquial Tehran Persian. */
  variety: Localized;
  /** BCP-47 tag used for text-to-speech. */
  speechTag: string;
  /** Script direction of the language. */
  rtl: boolean;
  /** Non-Latin scripts must provide a romanised pronunciation guide. */
  needsTransliteration: boolean;
};

export type Concept = {
  id: string;
  role: ConceptRole;
  meaning: Localized;
  /** When and how to use it (or where you'll hear it). */
  usage: Localized;
  register: Register;
};

export type DialogueLine = {
  conceptId: string;
};

export type Situation = {
  id: SituationId;
  icon: string;
  level: CefrLevel;
  minutes: number;
  title: Localized;
  description: Localized;
  objectives: Localized[];
  /** Concepts in teaching order. */
  concepts: Concept[];
  /** A short natural exchange built from this situation's concepts. */
  dialogue: DialogueLine[];
};

/** How one learning language expresses one concept. */
export type Realization = {
  text: string;
  transliteration?: string;
  /** Overrides the concept's default register when this language differs. */
  register?: Register;
  /** Language-specific cultural or usage note. */
  culture?: Localized;
};

/** All realizations for one learning language, keyed by concept id. */
export type LanguagePack = {
  language: LanguageId;
  review: ReviewStatus;
  expressions: Record<string, Realization>;
};

/** A fully resolved expression, ready for the UI. */
export type Expression = {
  /** Stable key: `${languageId}:${conceptId}`. */
  key: string;
  languageId: LanguageId;
  situationId: SituationId;
  concept: Concept;
  text: string;
  transliteration?: string;
  register: Register;
  level: CefrLevel;
  culture?: Localized;
  review: ReviewStatus;
};

export type Lesson = {
  situation: Situation;
  language: Language;
  expressions: Expression[];
  dialogue: Expression[];
};
