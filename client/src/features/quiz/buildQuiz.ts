import type { Expression, InterfaceLanguageId } from '../../content/types';
import { mulberry32, shuffle } from '../shared/random';

export { mulberry32 };

/**
 * - "produce": you see the meaning and pick what to SAY (for `say` concepts).
 * - "understand": you see what someone SAYS and pick its meaning (for `hear` concepts).
 * - "listen": you only HEAR the phrase (no text) and pick its meaning.
 */
export type QuestionKind = 'produce' | 'understand' | 'listen';

export type QuizOption = { id: string; label: string; transliteration?: string };

export type QuizQuestion = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  promptTransliteration?: string;
  options: QuizOption[];
  correctOptionId: string;
  expression: Expression;
};

export const PASS_RATIO = 0.7;

export function buildQuiz(
  expressions: Expression[],
  meaningLanguage: InterfaceLanguageId,
  seed = Date.now(),
  optionCount = 4,
  /** Where wrong options come from; defaults to the questions themselves. */
  pool: Expression[] = expressions,
): QuizQuestion[] {
  const rand = mulberry32(seed);
  const count = Math.min(optionCount, pool.length);

  return shuffle(expressions, rand).map(expression => {
    const kind: QuestionKind = expression.concept.role === 'hear' ? 'understand' : 'produce';
    const distractors = shuffle(pool.filter(e => e.key !== expression.key), rand).slice(0, count - 1);
    const toOption = (e: Expression): QuizOption =>
      kind === 'produce'
        ? { id: e.key, label: e.text, transliteration: e.transliteration }
        : { id: e.key, label: e.concept.meaning[meaningLanguage] };

    return {
      id: expression.key,
      kind,
      prompt: kind === 'produce' ? expression.concept.meaning[meaningLanguage] : expression.text,
      promptTransliteration: kind === 'understand' ? expression.transliteration : undefined,
      options: shuffle([expression, ...distractors], rand).map(toOption),
      correctOptionId: expression.key,
      expression,
    };
  });
}

/** Audio-only comprehension: hear a phrase, choose what it means. */
export function buildListening(
  expressions: Expression[],
  meaningLanguage: InterfaceLanguageId,
  seed = Date.now(),
  optionCount = 4,
): QuizQuestion[] {
  const rand = mulberry32(seed);
  const count = Math.min(optionCount, expressions.length);
  return shuffle(expressions, rand).map(expression => {
    const distractors = shuffle(expressions.filter(e => e.key !== expression.key), rand).slice(0, count - 1);
    return {
      id: expression.key,
      kind: 'listen' as const,
      prompt: expression.text,
      options: shuffle([expression, ...distractors], rand).map(e => ({ id: e.key, label: e.concept.meaning[meaningLanguage] })),
      correctOptionId: expression.key,
      expression,
    };
  });
}

export function hasPassed(correct: number, total: number) {
  return total > 0 && correct / total >= PASS_RATIO;
}
