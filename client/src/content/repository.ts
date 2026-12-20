/**
 * Content repository: the only module the UI uses to read learning content.
 *
 * Today it reads the bundled TypeScript content. When a backend is chosen
 * (Supabase is the preferred candidate), implement `ContentSource` against it
 * and swap it in here; screens will not need to change.
 */
import { LANGUAGES, getLanguage } from './languages';
import { PACKS } from './packs';
import { SITUATIONS, getSituation } from './situations';
import type {
  Expression, Language, LanguageId, LanguagePack, Lesson, Situation, SituationId,
} from './types';

export interface ContentSource {
  languages(): Language[];
  situations(): Situation[];
  pack(language: LanguageId): LanguagePack;
}

const bundledSource: ContentSource = {
  languages: () => LANGUAGES,
  situations: () => SITUATIONS,
  pack: language => PACKS[language],
};

let source: ContentSource = bundledSource;

/** Replace the content source (e.g. with a remote one, or a fixture in tests). */
export function setContentSource(next: ContentSource) {
  source = next;
}

export function listLanguages(): Language[] {
  return source.languages();
}

export function listSituations(): Situation[] {
  return source.situations();
}

export function expressionKey(language: LanguageId, conceptId: string) {
  return `${language}:${conceptId}`;
}

function resolve(situation: Situation, language: LanguageId, conceptId: string): Expression | null {
  const concept = situation.concepts.find(c => c.id === conceptId);
  const pack = source.pack(language);
  const realization = pack.expressions[conceptId];
  if (!concept || !realization) return null;
  return {
    key: expressionKey(language, conceptId),
    languageId: language,
    situationId: situation.id,
    concept,
    text: realization.text,
    transliteration: realization.transliteration,
    register: realization.register ?? concept.register,
    level: situation.level,
    culture: realization.culture,
    review: pack.review,
  };
}

export function getLesson(situationId: SituationId, language: LanguageId): Lesson {
  const situation = getSituation(situationId);
  const expressions = situation.concepts
    .map(c => resolve(situation, language, c.id))
    .filter((e): e is Expression => e !== null);
  const dialogue = situation.dialogue
    .map(line => resolve(situation, language, line.conceptId))
    .filter((e): e is Expression => e !== null);
  return { situation, language: getLanguage(language), expressions, dialogue };
}

/** Looks up a saved expression by its key (`lang:conceptId`). */
export function getExpressionByKey(key: string): Expression | null {
  const [language, conceptId] = key.split(':') as [LanguageId, string];
  if (!PACKS[language]) return null;
  for (const situation of source.situations()) {
    if (situation.concepts.some(c => c.id === conceptId)) {
      return resolve(situation, language, conceptId);
    }
  }
  return null;
}
