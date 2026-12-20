# RealLifeLanguage — mobile-first MVP source

A React Native / Expo starter rebuilt into an interactive learning MVP.

## Included in this source package

- Responsive home screen for web, Android and iOS.
- 10 selectable languages with vector flags. Persian uses a stylized historical Lion-and-Sun motif, not the current emblem.
- 8 selectable real-life learning situations.
- Lesson flow with phrase cards, meaning, context notes, phrase saving and a short knowledge check.
- Progress indicators and saved phrases for the current app session.
- Local starter phrase content for all 10 languages.

## Run locally

Open a terminal in `client/`:

```bash
npm install
npx expo start --web
```

For Android, run `npx expo start` and open the project in Expo Go, or create an Android development/production build using EAS.

## Important implementation status

This is a working MVP foundation, not a production-complete language platform yet.

- The included phrase bank is a starter restaurant/café lesson (5 phrases per language). At this stage the lesson flow is reusable from all 8 situation cards, but the phrase bank is not yet separately authored for every situation. Expand and review the lesson content before public launch.
- UI labels have initial translations for the 10 languages; some explanatory/helper copy and situation titles remain in English.
- Progress and saved phrases are held in React state and reset when the app process is restarted. Add persistent local storage or a backend before release.
- Audio playback, speech recognition, authentication, subscription payments, cloud sync, analytics and content-management tools are not connected. They require choosing providers and, where applicable, adding credentials.
- The Persian Lion-and-Sun flag is a simplified vector illustration. Replace it with an approved, historically accurate asset if exact heraldic detail is required.

## Suggested next integrations

1. Persistent storage: AsyncStorage or a backend account.
2. Voice: a text-to-speech provider and speech-recognition provider.
3. Backend: lesson/content API, user accounts and progress sync.
4. Payments: App Store / Google Play compliant subscriptions.
5. Content: editorially reviewed, scenario-specific lessons and quizzes for every language.
