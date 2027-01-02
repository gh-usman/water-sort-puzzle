# Releasing Water Sort Puzzle

The levels play fully offline. Optional rewarded ads (AdMob) need internet. On Android, Google Play Games Services
signs the player in (optional; project id in `android/app/src/main/res/values/strings.xml`). Everything below is
what is left to do by hand before a store upload.

## Assets made in this repo

- App icon: `scripts/icon/icon.svg` (source) and `scripts/icon/icon-1024.png`.
  iOS sizes live in `ios/WaterSortPuzzle/Images.xcassets/AppIcon.appiconset`,
  Android in `android/app/src/main/res/mipmap-*`.
- Sounds: `scripts/generate-sounds.py` writes `src/assets/sounds/*.wav`.
  They are generated, so there are no licence questions.
- Launch screen: iOS `LaunchScreen.storyboard`, Android `windowBackground`
  (`res/values/colors.xml`), both in the brand purple `#6C63FF`.
- Google Play listing: `store-listing/` has the icon, banner, screenshots, text, form answers
  and `privacy-policy.html`. The policy text lives in `src/screens/privacy/privacyStrings.ts`;
  after changing it run `node store-listing/make-privacy.js` and upload the page again.

## Android

1. Create the upload keystore (once). `keytool` asks for a password and your details:
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore android/app/watersor.keystore -alias watersort -keyalg RSA -keysize 2048 -validity 10000
   ```
   `*.keystore` is in `.gitignore`. **Back the file and password up** (e.g. a password
   manager): if they are lost, Play App Signing needs a key reset to update the app.
2. Put these in `~/.gradle/gradle.properties` (your home folder, not the repo):
   ```
   WATERSORT_UPLOAD_STORE_FILE=watersor.keystore
   WATERSORT_UPLOAD_KEY_ALIAS=watersort
   WATERSORT_UPLOAD_STORE_PASSWORD=your-password
   WATERSORT_UPLOAD_KEY_PASSWORD=your-password
   ```
   `android/app/build.gradle` signs release builds with this key when these are set,
   otherwise with the debug key.
3. `cd android && ./gradlew bundleRelease` gives `app-release.aab` for Play Console;
   `./gradlew assembleRelease` gives an installable APK.

### Play Games Services sign-in

The OAuth credential in Play Console must hold the SHA-1 of the key that signed the
installed app, so one Android credential is needed per key:

- Store installs: the **App signing key** SHA-1 (Play Console > App integrity).
- APKs installed by hand: the upload key SHA-1 (`keytool -list -v -keystore android/app/watersor.keystore`).

Until the Play Games project is published, only its listed testers can sign in.

### Ads (AdMob)

Android release builds show real ads. Debug builds and iOS show Google's test ads.

- App id: `android_app_id` in `app.json`. It must be the real one (`ca-app-pub-7092651892260667~...`),
  not Google's sample (`ca-app-pub-3940256099942544~...`), before a store upload.
- Ad unit ids: `unitIds` in `src/services/adService.ts`.

Never tap live ads yourself: register your phone as a test device in AdMob first.
Publish a consent message in AdMob (Privacy & messaging), or players in the EEA and UK get no ads.

## iOS

1. In Xcode, set your Team under Signing & Capabilities and a unique bundle id.
2. Product > Archive, then Distribute App > App Store Connect.

## Before each release

- `npm test`, `npx tsc --noEmit`, `npx eslint src`
- Bump `versionCode`/`versionName` (Android) and Version/Build (iOS).
