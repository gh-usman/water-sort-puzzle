# Releasing Water Sort Puzzle

The app is fully offline: no accounts, no network, no ads. Everything below is
what is left to do by hand before a store upload.

## Assets made in this repo

- App icon: `scripts/icon/icon.svg` (source) and `scripts/icon/icon-1024.png`.
  iOS sizes live in `ios/WaterSortPuzzle/Images.xcassets/AppIcon.appiconset`,
  Android in `android/app/src/main/res/mipmap-*`.
- Sounds and music: `scripts/generate-sounds.py` writes `src/assets/sounds/*.wav`.
  They are generated, so there are no licence questions.
- Launch screen: iOS `LaunchScreen.storyboard`, Android `windowBackground`
  (`res/values/colors.xml`), both in the brand purple `#6C63FF`.

## Android

1. Create an upload keystore (keep it out of git):
   `keytool -genkeypair -v -storetype PKCS12 -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. Put the passwords in `~/.gradle/gradle.properties` (not in the repo) and add a
   `release` signing config in `android/app/build.gradle`.
3. `cd android && ./gradlew bundleRelease` gives `app-release.aab` for Play Console.

## iOS

1. In Xcode, set your Team under Signing & Capabilities and a unique bundle id.
2. Product > Archive, then Distribute App > App Store Connect.

## Before each release

- `npm test`, `npx tsc --noEmit`, `npx eslint src`
- Bump `versionCode`/`versionName` (Android) and Version/Build (iOS).
