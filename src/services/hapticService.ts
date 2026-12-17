import HapticFeedback from 'react-native-haptic-feedback';
import { useSettingsStore } from '../store/useSettingsStore';

type HapticKind =
  | 'selection'
  | 'impactLight'
  | 'impactMedium'
  | 'notificationSuccess'
  | 'notificationError';

const options = {
  enableVibrateFallback: false,
  ignoreAndroidSystemSettings: false,
};

export const hapticService = {
  trigger(kind: HapticKind) {
    if (!useSettingsStore.getState().hapticsEnabled) {
      return;
    }
    HapticFeedback.trigger(kind, options);
  },
};
