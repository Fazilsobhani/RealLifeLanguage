import type { Language, LanguageId } from './types';

export const LANGUAGES: Language[] = [
  {
    id: 'en', name: 'English', native: 'English', speechTag: 'en-GB', rtl: false, needsTransliteration: false,
    region: { en: 'United Kingdom', fa: 'بریتانیا' },
    variety: { en: 'British English', fa: 'انگلیسی بریتانیایی' },
  },
  {
    id: 'it', name: 'Italian', native: 'Italiano', speechTag: 'it-IT', rtl: false, needsTransliteration: false,
    region: { en: 'Italy', fa: 'ایتالیا' },
    variety: { en: 'Standard Italian', fa: 'ایتالیایی معیار' },
  },
  {
    id: 'ar', name: 'Arabic', native: 'العربية', speechTag: 'ar-SA', rtl: true, needsTransliteration: true,
    region: { en: 'Arab world', fa: 'جهان عرب' },
    variety: {
      en: 'Modern Standard Arabic (understood everywhere; daily speech uses local dialects)',
      fa: 'عربی معیار (همه‌جا فهمیده می‌شود؛ در گفت‌وگوی روزمره از لهجه‌های محلی استفاده می‌شود)',
    },
  },
  {
    id: 'es', name: 'Spanish', native: 'Español', speechTag: 'es-ES', rtl: false, needsTransliteration: false,
    region: { en: 'Spain', fa: 'اسپانیا' },
    variety: { en: 'Peninsular Spanish', fa: 'اسپانیایی اسپانیا' },
  },
  {
    id: 'de', name: 'German', native: 'Deutsch', speechTag: 'de-DE', rtl: false, needsTransliteration: false,
    region: { en: 'Germany', fa: 'آلمان' },
    variety: { en: 'Standard German', fa: 'آلمانی معیار' },
  },
  {
    id: 'fa', name: 'Persian', native: 'فارسی', speechTag: 'fa-IR', rtl: true, needsTransliteration: true,
    region: { en: 'Iran', fa: 'ایران' },
    variety: { en: 'Colloquial Tehran Persian', fa: 'فارسی محاوره‌ای تهرانی' },
  },
  {
    id: 'fr', name: 'French', native: 'Français', speechTag: 'fr-FR', rtl: false, needsTransliteration: false,
    region: { en: 'France', fa: 'فرانسه' },
    variety: { en: 'Standard French', fa: 'فرانسوی معیار' },
  },
  {
    id: 'el', name: 'Greek', native: 'Ελληνικά', speechTag: 'el-GR', rtl: false, needsTransliteration: true,
    region: { en: 'Greece', fa: 'یونان' },
    variety: { en: 'Modern Greek', fa: 'یونانی امروزی' },
  },
  {
    id: 'zh', name: 'Chinese', native: '中文', speechTag: 'zh-CN', rtl: false, needsTransliteration: true,
    region: { en: 'Mainland China', fa: 'سرزمین اصلی چین' },
    variety: { en: 'Mandarin, simplified characters with pinyin', fa: 'ماندارین با حروف ساده‌شده و پین‌یین' },
  },
  {
    id: 'hi', name: 'Hindi', native: 'हिन्दी', speechTag: 'hi-IN', rtl: false, needsTransliteration: true,
    region: { en: 'India', fa: 'هند' },
    variety: {
      en: 'Everyday Hindi, with English loanwords where locals use them',
      fa: 'هندی روزمره، با واژه‌های انگلیسی رایج',
    },
  },
];

export const LANGUAGE_IDS = LANGUAGES.map(l => l.id);

export function getLanguage(id: LanguageId): Language {
  const found = LANGUAGES.find(l => l.id === id);
  if (!found) throw new Error(`Unknown language: ${id}`);
  return found;
}

export function isLanguageId(value: unknown): value is LanguageId {
  return typeof value === 'string' && (LANGUAGE_IDS as string[]).includes(value);
}
