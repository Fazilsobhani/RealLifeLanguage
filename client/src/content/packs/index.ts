import type { LanguageId, LanguagePack } from '../types';
import { ar } from './ar';
import { de } from './de';
import { el } from './el';
import { en } from './en';
import { es } from './es';
import { fa } from './fa';
import { fr } from './fr';
import { hi } from './hi';
import { it } from './it';
import { zh } from './zh';

export const PACKS: Record<LanguageId, LanguagePack> = { en, it, ar, es, de, fa, fr, el, zh, hi };
