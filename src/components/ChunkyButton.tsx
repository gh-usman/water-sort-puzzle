import React, { FC, ReactNode } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks';
import { feedback } from '../services/feedback';
import { shade } from '../util/helper';
import { AppText } from './AppText';

export type ChunkyColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

type ChunkyButtonProps = {
  label?: string;
  icon?: ReactNode;
  onPress: () => void;
  color?: ChunkyColor;
  size?: 'lg' | 'md';
  disabled?: boolean;
  style?: ViewStyle;
  children?: ReactNode;
};

const EDGE = { lg: 7, md: 5 };

/**
 * Game-style "3D" button: a coloured face sitting on a darker edge.
 * Pressing pushes the face down onto the edge.
 */
export const ChunkyButton: FC<ChunkyButtonProps> = ({
  label,
  icon,
  onPress,
  color = 'primary',
  size = 'lg',
  disabled = false,
  style,
  children,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const face = {
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    warning: colors.coin,
    danger: colors.error,
    neutral: colors.surfaceElevated,
  }[color];
  const text =
    color === 'neutral' && !theme.isDark ? colors.primary : '#FFFFFF';
  const edge = EDGE[size];
  const press = useSharedValue(0);

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * edge }],
  }));

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        press.value = withTiming(1, { duration: 60 });
      }}
      onPressOut={() => {
        press.value = withTiming(0, { duration: 120 });
      }}
      onPress={() => {
        feedback.click();
        onPress();
      }}
      style={[disabled && styles.disabled, style]}
    >
      <View
        style={[
          styles.edge,
          size === 'lg' ? styles.lg : styles.md,
          {
            backgroundColor: shade(face, color === 'neutral' ? -0.12 : -0.28),
            paddingBottom: edge,
          },
          theme.shadow(2),
        ]}
      >
        <Animated.View
          style={[
            styles.face,
            size === 'lg' ? styles.faceLg : styles.faceMd,
            { backgroundColor: face, borderColor: shade(face, 0.25) },
            faceStyle,
          ]}
        >
          {icon}
          {label ? (
            <AppText
              variant={size === 'lg' ? 'h2' : 'button'}
              color={text}
              style={styles.label}
            >
              {label}
            </AppText>
          ) : null}
          {children}
        </Animated.View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  edge: { borderRadius: 22 },
  lg: { borderRadius: 26 },
  md: { borderRadius: 18 },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderTopWidth: 2,
  },
  faceLg: { minHeight: 62, paddingHorizontal: 28, borderRadius: 26 },
  faceMd: { minHeight: 46, paddingHorizontal: 18, borderRadius: 18 },
  label: { letterSpacing: 0.5 },
  disabled: { opacity: 0.5 },
});
