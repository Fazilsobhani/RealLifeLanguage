/**
 * Pronunciation scoring from a speech-recognition transcript.
 * We compare what the recogniser heard with the target sentence, ignoring
 * case, punctuation, spacing and accents, and use the best of the alternatives.
 */

export type SpeechGrade = 'great' | 'close' | 'retry';

export function normalizeForScoring(text: string): string {
  return text
    .normalize('NFKD')
    // Combining marks: Latin accents, Greek tonos, Arabic harakat, Devanagari virama/nukta…
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u093c\u094d]/g, '')
    .toLowerCase()
    // Punctuation and symbols in any script, plus spaces and zero-width joiners.
    .replace(/[\p{P}\p{S}\s\u200c\u200d]+/gu, '')
    // Persian/Arabic letter variants the recogniser may return interchangeably.
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
}

export function levenshtein(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  if (!x.length) return y.length;
  if (!y.length) return x.length;
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[y.length];
}

/** 0–100 similarity between a target sentence and what was heard. */
export function similarity(target: string, heard: string): number {
  const a = normalizeForScoring(target);
  const b = normalizeForScoring(heard);
  if (!a.length || !b.length) return 0;
  const distance = levenshtein(a, b);
  return Math.round(Math.max(0, 1 - distance / Math.max([...a].length, [...b].length)) * 100);
}

export function bestScore(target: string, alternatives: string[]): { score: number; heard: string } {
  let best = { score: 0, heard: alternatives[0] ?? '' };
  for (const heard of alternatives) {
    const score = similarity(target, heard);
    if (score > best.score) best = { score, heard };
  }
  return best;
}

export function gradeFor(score: number): SpeechGrade {
  if (score >= 85) return 'great';
  if (score >= 60) return 'close';
  return 'retry';
}

/** Which of several candidate sentences the learner most likely said. */
export function closestOption<T extends { text: string }>(options: T[], alternatives: string[]) {
  let best: { option: T; score: number } | null = null;
  for (const option of options) {
    const { score } = bestScore(option.text, alternatives);
    if (!best || score > best.score) best = { option, score };
  }
  return best;
}
