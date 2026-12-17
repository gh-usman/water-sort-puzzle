import React, { FC, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useTheme } from '../hooks';
import { AppText } from './AppText';

type ToastProps = {
  message: string | null;
  onHide: () => void;
  durationMs?: number;
};

/** Short message that drops in from the top and leaves by itself. */
export const Toast: FC<ToastProps> = ({
  message,
  onHide,
  durationMs = 1800,
}) => {
  const theme = useTheme();

  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = setTimeout(onHide, durationMs);
    return () => clearTimeout(timer);
  }, [message, onHide, durationMs]);

  if (!message) {
    return null;
  }
  return (
    <Animated.View
      key={message}
      entering={FadeInUp.duration(200)}
      exiting={FadeOutUp.duration(200)}
      pointerEvents="none"
      style={[
        styles.toast,
        { backgroundColor: theme.colors.textPrimary },
        theme.shadow(2),
      ]}
    >
      <AppText variant="bodyBold" color={theme.colors.background}>
        {message}
      </AppText>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: 110,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    zIndex: 60,
  },
});
