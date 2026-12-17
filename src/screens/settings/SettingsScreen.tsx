import React, { FC, useEffect } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  AppText,
  ChunkyButton,
  Icon,
  IconName,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { feedback } from '../../services/feedback';
import { useProgressStore, useSettingsStore } from '../../store';
import { themeLabels } from '../../util/theme';
import { settingsStrings } from './settingsStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const TRACK_W = 58;
const KNOB = 26;

const Toggle: FC<{ value: boolean }> = ({ value }) => {
  const { colors } = useTheme();
  const x = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    x.value = withSpring(value ? 1 : 0, { damping: 16, stiffness: 220 });
  }, [value, x]);
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value * (TRACK_W - KNOB - 8) }],
  }));
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: value ? colors.success : colors.border },
      ]}
    >
      <Animated.View style={[styles.knob, knob]} />
    </View>
  );
};

const Row: FC<{
  icon: IconName;
  label: string;
  children: React.ReactNode;
  onPress?: () => void;
}> = ({ icon, label, children, onPress }) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'switch' : undefined}
      style={[
        styles.row,
        { backgroundColor: theme.colors.surface },
        theme.shadow(1),
      ]}
    >
      <View
        style={[styles.rowIcon, { backgroundColor: theme.colors.primarySoft }]}
      >
        <Icon name={icon} size={22} color={theme.colors.primary} />
      </View>
      <AppText variant="h3" style={styles.rowLabel}>
        {label}
      </AppText>
      {children}
    </Pressable>
  );
};

export const SettingsScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const settings = useSettingsStore();
  const resetProgress = useProgressStore(s => s.resetProgress);

  const toggle = (fn: () => void) => () => {
    fn();
    feedback.click();
  };

  const confirmReset = () =>
    Alert.alert(settingsStrings.resetTitle, settingsStrings.resetBody, [
      { text: settingsStrings.cancel, style: 'cancel' },
      {
        text: settingsStrings.reset,
        style: 'destructive',
        onPress: resetProgress,
      },
    ]);

  return (
    <ScreenContainer>
      <ScreenHeader
        title={settingsStrings.title}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.list}>
        <Row
          icon="volume"
          label={settingsStrings.sound}
          onPress={toggle(settings.toggleSound)}
        >
          <Toggle value={settings.soundEnabled} />
        </Row>
        <Row
          icon="music"
          label={settingsStrings.music}
          onPress={toggle(settings.toggleMusic)}
        >
          <Toggle value={settings.musicEnabled} />
        </Row>
        <Row
          icon="vibrate"
          label={settingsStrings.haptics}
          onPress={toggle(settings.toggleHaptics)}
        >
          <Toggle value={settings.hapticsEnabled} />
        </Row>
        <Row
          icon="palette"
          label={settingsStrings.theme}
          onPress={() => navigation.navigate('Themes')}
        >
          <AppText variant="bodyBold" color={theme.colors.primary}>
            {themeLabels[settings.themeName]} ›
          </AppText>
        </Row>
      </View>

      <View style={styles.footer}>
        <ChunkyButton
          label={settingsStrings.resetButton}
          color="neutral"
          size="md"
          icon={<Icon name="trash" size={20} color={theme.colors.error} />}
          onPress={confirmReset}
        />
        <AppText
          variant="caption"
          color={theme.colors.textMuted}
          style={styles.version}
        >
          {settingsStrings.version}
        </AppText>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { gap: 12, marginTop: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    gap: 12,
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { flex: 1 },
  track: { width: TRACK_W, height: KNOB + 8, borderRadius: 999, padding: 4 },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 24,
    gap: 14,
    alignItems: 'center',
  },
  version: { textAlign: 'center' },
});
