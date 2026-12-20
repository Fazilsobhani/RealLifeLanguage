# Implementation status

Branch: `version-2-full-platform` · Phase 3: practice activities, conversation, redesign, OTA updates

## New in phase 3
- **Five activities per lesson**: phrases → listening → speaking → conversation → final check, with a lesson hub showing progress.
- **Listening**: audio-only questions with normal and slow playback.
- **Speaking**: speech recognition (`expo-speech-recognition`) scores pronunciation 0–100% against the target phrase; falls back to self-check where recognition is unavailable.
- **Conversation (role-play)**: the app plays the local, you answer by voice or by tapping a reply; hints on wrong answers. Built on a `ConversationPartner` interface so an AI partner can replace the scripted one later.
- **Practice tab**: review mistakes, listening mix, speaking drill, surprise conversation.
- **Motivation**: XP, levels, daily goal ring, day streak, profile with progress per language.
- **New design**: tab navigation (Learn, Practice, Saved, Profile), gradients, icons, progress rings, animations, haptics.
- **Over-the-air updates** with EAS Update (`expo-updates`), in-app "restart to update" banner, and an APK build profile. See `docs/technical/BUILD_AND_UPDATES.md`.

## Working now
- **Modular Expo Router app** in `client/src/` (routes, features, content, state, services, i18n, theme).
- **10 learning languages × 8 situations = 49 concepts, 490 expressions**, each with meaning and usage notes in English and Persian, register (formal/neutral/informal…), CEFR level, and romanised pronunciation for Arabic, Persian, Greek, Chinese and Hindi.
- **"You say" vs "You will hear"** phrases, plus a dialogue for every situation.
- **Local insight notes** for language-specific culture (e.g. Italian *appello*, Chinese WeChat, Spanish *cita previa*).
- **Pronunciation playback** with the device's built-in text-to-speech (`expo-speech`), no API key needed.
- **Generated quizzes**: one question per phrase, 4 shuffled options, production questions for things you say and comprehension questions for things you hear; 70% to pass.
- **Progress per learning language**, best score per lesson, and saved phrases, **stored on the device** (survive restarts; localStorage on web).
- **App language** (English / فارسی) separate from the learning language, with right-to-left layout and Persian digits.
- **Content validator** and unit tests: `npm run check`.

## Not yet done
- Native-speaker review of all content (every pack is marked `draft`).
- Recorded native audio (pronunciation currently uses device text-to-speech).
- AI conversation partner (needs a small server holding the API key).
- More levels per situation (currently one lesson each, A1–B1).
- Arabic dialects (only Modern Standard Arabic so far).
- Accounts, cloud sync, backend (Supabase is the preferred candidate), payments, admin/content tools.
- Testing on real Android/iOS devices and store release.

## Code map (`client/`)
| Path | Purpose |
| --- | --- |
| `src/app/` | Routes only (Expo Router): `(tabs)/` (Learn, Practice, Saved, Profile), `lesson/[situationId]/` (hub + `[activity]`), `drill/[mode]`, `settings` |
| `src/features/activities/` | Phrases, listening, speaking, role-play and quiz sessions |
| `src/features/roleplay/partner.ts` | `ConversationPartner` interface and `ScriptedPartner` |
| `src/features/speaking/` | Speech-recognition hook, mic button, pronunciation scoring |
| `src/features/` (other) | Home, lesson hub, practice, profile, saved, settings screens |
| `src/content/types.ts` | Content model |
| `src/content/situations.ts` | Situations, concepts (meaning + usage in en/fa), dialogues |
| `src/content/packs/<lang>.ts` | How each language says each concept — one file per language for reviewers |
| `src/content/repository.ts` | Data-access layer; the only place the UI reads content from. Swap `ContentSource` for a backend later |
| `src/content/validate.ts` | Content rules (completeness, transliteration, duplicates) |
| `src/state/` | App state, reducer, storage migration |
| `src/services/` | Storage, text-to-speech, speech recognition, haptics, OTA updates |
| `src/i18n/` | Interface strings (en, fa) and direction helpers |
| `scripts/` | `validate-content.ts`, `test.ts` |

## Adding content
1. **New phrase in a situation:** add a concept in `src/content/situations.ts`, then add its text to **every** file in `src/content/packs/`. `npm run validate:content` lists anything missing.
2. **New situation:** add the id to `SituationId` in `types.ts`, then the situation in `situations.ts` and its phrases in every pack.
3. **New learning language:** add it to `LanguageId`, `languages.ts`, a new pack file, `packs/index.ts`, and a flag in `components/CountryFlag.tsx`.
4. After a native speaker has checked a pack, change its `review` from `'draft'` to `'reviewed'`.

## Commands (inside `client/`)
```bash
npm install
npm run check          # typecheck + content validation + tests
npx expo start --web   # run in the browser
npx expo start         # Expo Go works, but without speech recognition
```

Installable APK and over-the-air updates: see `docs/technical/BUILD_AND_UPDATES.md`.
