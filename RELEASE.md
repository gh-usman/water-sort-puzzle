# Releasing Water Sort Puzzle

The app is fully offline: no accounts, no network, no ads. Everything below is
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

## iOS

1. In Xcode, set your Team under Signing & Capabilities and a unique bundle id.
2. Product > Archive, then Distribute App > App Store Connect.

## Before each release

- `npm test`, `npx tsc --noEmit`, `npx eslint src`
- Bump `versionCode`/`versionName` (Android) and Version/Build (iOS).
