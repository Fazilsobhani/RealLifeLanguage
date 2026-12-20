/**
 * Content checks. Run with `npm run validate:content`.
 * Every rule here protects a promise the app makes to learners.
 */
import { LANGUAGES } from './languages';
import { PACKS } from './packs';
import { SITUATIONS } from './situations';
import type { InterfaceLanguageId } from './types';

const INTERFACE: InterfaceLanguageId[] = ['en', 'fa'];

export function validateContent(): string[] {
  const errors: string[] = [];
  const conceptIds = new Set<string>();

  for (const s of SITUATIONS) {
    for (const lang of INTERFACE) {
      if (!s.title[lang]?.trim()) errors.push(`${s.id}: missing title (${lang})`);
      if (!s.description[lang]?.trim()) errors.push(`${s.id}: missing description (${lang})`);
    }
    if (s.concepts.length < 4) errors.push(`${s.id}: needs at least 4 concepts for a quiz`);
    if (!s.concepts.some(c => c.role === 'say')) errors.push(`${s.id}: has no "say" concepts`);

    for (const c of s.concepts) {
      if (conceptIds.has(c.id)) errors.push(`duplicate concept id: ${c.id}`);
      conceptIds.add(c.id);
      for (const lang of INTERFACE) {
        if (!c.meaning[lang]?.trim()) errors.push(`${c.id}: missing meaning (${lang})`);
        if (!c.usage[lang]?.trim()) errors.push(`${c.id}: missing usage note (${lang})`);
      }
    }
    for (const line of s.dialogue) {
      if (!s.concepts.some(c => c.id === line.conceptId)) {
        errors.push(`${s.id}: dialogue uses unknown concept ${line.conceptId}`);
      }
    }
  }

  for (const language of LANGUAGES) {
    const pack = PACKS[language.id];
    if (!pack) { errors.push(`${language.id}: no language pack`); continue; }
    if (pack.language !== language.id) errors.push(`${language.id}: pack declares language ${pack.language}`);

    for (const id of conceptIds) {
      const x = pack.expressions[id];
      if (!x) { errors.push(`${language.id}: missing expression for ${id}`); continue; }
      if (!x.text.trim()) errors.push(`${language.id}:${id}: empty text`);
      if (language.needsTransliteration && !x.transliteration?.trim()) {
        errors.push(`${language.id}:${id}: missing transliteration`);
      }
      if (x.culture) {
        for (const lang of INTERFACE) {
          if (!x.culture[lang]?.trim()) errors.push(`${language.id}:${id}: culture note missing ${lang}`);
        }
      }
    }
    for (const id of Object.keys(pack.expressions)) {
      if (!conceptIds.has(id)) errors.push(`${language.id}: expression for unknown concept ${id}`);
    }

    // Distinct texts within a lesson, otherwise quiz options would repeat.
    for (const s of SITUATIONS) {
      const texts = s.concepts.map(c => pack.expressions[c.id]?.text).filter(Boolean);
      if (new Set(texts).size !== texts.length) errors.push(`${language.id}:${s.id}: duplicate expression texts`);
    }
  }

  return errors;
}
