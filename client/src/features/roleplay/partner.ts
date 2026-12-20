/**
 * Conversation partners for role-play.
 *
 * A partner plays the other person in a situation (waiter, shop assistant,
 * colleague…). The screen only talks to the `ConversationPartner` interface,
 * so the scripted partner below can later be swapped for an AI partner that
 * calls a server (the API key must stay on the server, never in the app).
 */
import type { Expression, Lesson } from '../../content/types';
import { closestOption } from '../speaking/score';
import { mulberry32, sample, shuffle } from '../shared/random';

export type LearnerPrompt = {
  /** What the learner is expected to say. */
  expected: Expression;
  /** Choices shown on screen (the expected line among them). */
  options: Expression[];
};

export type PartnerStep = {
  /** Lines the partner says before it is the learner's turn. */
  partnerLines: Expression[];
  /** The learner's turn, or null when the conversation is over. */
  prompt: LearnerPrompt | null;
};

export type AnswerResult = {
  accepted: boolean;
  /** The option the learner's words were matched to. */
  matched: Expression | null;
  /** 0–100 similarity between what was said and the matched option. */
  score: number;
};

export interface ConversationPartner {
  readonly kind: 'scripted' | 'ai';
  next(): Promise<PartnerStep>;
  /** `heard` holds what the learner said (speech alternatives) or the option they tapped. */
  answer(heard: string[]): Promise<AnswerResult>;
}

/** Minimum similarity for a spoken answer to count. */
export const ACCEPT_SCORE = 60;

/** Follows the lesson's dialogue; the learner must produce each of "their" lines. */
export class ScriptedPartner implements ConversationPartner {
  readonly kind = 'scripted' as const;
  private cursor = 0;
  private current: LearnerPrompt | null = null;
  private readonly rand: () => number;

  constructor(private readonly lesson: Lesson, seed = Date.now(), private readonly optionCount = 3) {
    this.rand = mulberry32(seed);
  }

  async next(): Promise<PartnerStep> {
    const lines = this.lesson.dialogue;
    const partnerLines: Expression[] = [];
    while (this.cursor < lines.length && lines[this.cursor].concept.role === 'hear') {
      partnerLines.push(lines[this.cursor]);
      this.cursor++;
    }
    if (this.cursor >= lines.length) {
      this.current = null;
      return { partnerLines, prompt: null };
    }
    const expected = lines[this.cursor];
    const pool = this.lesson.expressions.filter(e => e.concept.role === 'say' && e.key !== expected.key);
    const options = shuffle([expected, ...sample(pool, this.optionCount - 1, this.rand)], this.rand);
    this.current = { expected, options };
    return { partnerLines, prompt: this.current };
  }

  async answer(heard: string[]): Promise<AnswerResult> {
    const prompt = this.current;
    if (!prompt) return { accepted: false, matched: null, score: 0 };
    const best = closestOption(prompt.options, heard);
    const matched = best?.option ?? null;
    const score = best?.score ?? 0;
    const accepted = matched?.key === prompt.expected.key && score >= ACCEPT_SCORE;
    if (accepted) this.cursor++;
    return { accepted, matched, score };
  }
}
