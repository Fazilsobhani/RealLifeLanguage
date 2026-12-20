# Building the Android app and shipping updates

RealLifeLanguage uses **EAS Build** to make installable apps and **EAS Update** to
deliver new versions over the air (no reinstall). Both need a free Expo account.

## One-time setup

1. Create a free account at https://expo.dev/signup.
2. In a terminal (Codespace is fine):
   ```bash
   cd client
   npx eas-cli@latest login          # sign in with the Expo account
   npx eas-cli@latest init           # links this project; adds extra.eas.projectId to app.json
   npx eas-cli@latest update:configure   # adds the updates URL to app.json
   ```
3. Commit the changes these commands made to `app.json`.

## Build an installable APK

```bash
npx eas-cli@latest build --platform android --profile preview
```

The build runs on Expo's servers. When it finishes you get a link and a QR code:
open it on the phone, download the APK and install it (allow "install unknown apps"
for the browser when Android asks).

`preview` makes an APK on the `preview` update channel. `production` makes an
`.aab` for Google Play on the `production` channel.

## Ship an update without reinstalling

After changing JavaScript/TypeScript code or content:

```bash
npm run check
npx eas-cli@latest update --channel preview --message "Describe the change"
```

Installed apps download it on the next launch and show
**"A new version is ready — Restart to update"**. Settings also has
**Check for updates**.

### When a new APK is needed instead

An over-the-air update can only change JavaScript, content and images. Build a new
APK when you:

- add or upgrade a package with native code (anything installed with `npx expo install` that has Android/iOS code),
- change permissions, the app icon, splash screen, package name or other native settings in `app.json`,
- change `version` in `app.json` (the runtime version follows it, so old installs won't receive updates made for the new version).

## Notes

- Speech recognition uses the phone's recogniser (Google speech services on most Android phones). It does not work in Expo Go; use the APK. On the web it works in Chrome and Edge.
- Android package name: `com.fazilsobhani.reallifelanguage`. It cannot change after publishing on Google Play.
