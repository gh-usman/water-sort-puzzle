import React, { FC, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks';
import { feedback } from '../services/feedback';
import { shade } from '../util/helper';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';

type RoundButtonProps = {
  icon: IconName;
  onPress: () => void;
  size?: number;
  color?: 'primary' | 'secondary' | 'neutral' | 'warning';
  /** Small bubble on the corner, e.g. undo count or a coin price. */
  badge?: ReactNode;
  label?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/** Round chunky icon button used in the HUD and menus. */
export const RoundButton: FC<RoundButtonProps> = ({
  icon,
  onPress,
  size = 56,
  color = 'neutral',
  badge,
  label,
  disabled = false,
  accessibilityLabel,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const face = {
    primary: colors.primary,
    secondary: colors.secondary,
    neutral: colors.surfaceElevated,
    warning: colors.coin,
  }[color];
  const iconColor =
    color === 'neutral' && !theme.isDark ? colors.primary : '#FFFFFF';
  const edge = Math.round(size * 0.09);
  const press = useSharedValue(0);
  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * edge }],
  }));

  return (
    <View style={styles.wrap}>
      <Pressable
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label ?? icon}
        hitSlop={6}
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
        style={disabled && styles.disabled}
      >
        <View
          style={[
            {
              width: size,
              height: size + edge,
              borderRadius: size / 2,
              backgroundColor: shade(face, color === 'neutral' ? -0.12 : -0.28),
            },
            theme.shadow(2),
          ]}
        >
          <Animated.View
            style={[
              styles.face,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: face,
                borderColor: shade(face, 0.3),
              },
              faceStyle,
            ]}
          >
            <Icon name={icon} size={size * 0.46} color={iconColor} />
          </Animated.View>
        </View>
        {badge !== undefined && badge !== null ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.error, borderColor: colors.surface },
            ]}
          >
            {typeof badge === 'string' || typeof badge === 'number' ? (
              <AppText
                variant="caption"
                color="#FFFFFF"
                style={styles.badgeText}
              >
                {badge}
              </AppText>
            ) : (
              badge
            )}
          </View>
        ) : null}
      </Pressable>
      {label ? (
        <AppText
          variant="caption"
          color={colors.textSecondary}
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  disabled: { opacity: 0.45 },
  wrap: { alignItems: 'center' },
  face: { alignItems: 'center', justifyContent: 'center', borderTopWidth: 2 },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  badgeText: { fontWeight: '800', fontSize: 12, lineHeight: 15 },
  label: { marginTop: 6, fontWeight: '700' },
});
