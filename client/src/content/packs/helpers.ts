import type { Localized, Realization, Register } from '../types';

/** Short helper for a realization. */
export function r(
  text: string,
  transliteration?: string,
  extra: { register?: Register; culture?: Localized } = {},
): Realization {
  return { text, ...(transliteration ? { transliteration } : {}), ...extra };
}

export function culture(en: string, fa: string): Localized {
  return { en, fa };
}
