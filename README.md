# Water Sort Puzzle

An offline colour-sorting puzzle game built with React Native CLI and TypeScript.

## Stack

- React Native 0.89 (CLI, not Expo) + TypeScript
- Zustand + AsyncStorage for state and offline saves
- React Navigation (native stack)
- Reanimated 4, Gesture Handler, React Native Skia
- react-native-sound, react-native-haptic-feedback

## Project layout

```
src/
  assets/       fonts, images, icons, sounds
  components/   shared UI pieces
  game/         pure game engine: rules, undo, solver, level generator (no React)
  hooks/
  navigation/
  screens/      one folder per screen
  services/     sound, haptics
  store/        Zustand stores
  util/         theme, storage, helpers
```

## Run

```bash
npm install
cd ios && LANG=en_US.UTF-8 bundle exec pod install && cd ..
npm start
npm run ios      # or: npm run android
```

## Tests

```bash
npm test
```
