import React, { FC } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../hooks';
import { AppText } from './AppText';
import { ChunkyButton } from './ChunkyButton';
import { Icon, IconName } from './Icon';

type ConfirmPopupProps = {
  visible: boolean;
  icon: IconName;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  /** 'danger' for things that lose progress, 'success' for an offer. */
  tone?: 'danger' | 'success';
  confirmDisabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Game-style yes/no popup, used instead of the system Alert.
 * The back button and a tap outside the card both cancel.
 */
export const ConfirmPopup: FC<ConfirmPopupProps> = ({
  visible,
  icon,
  title,
  body,
  cancelLabel,
  confirmLabel,
  tone = 'danger',
  confirmDisabled = false,
  onCancel,
  onConfirm,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <Animated.View
        entering={FadeIn.duration(180)}
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
        />
        <Animated.View
          entering={ZoomIn.duration(220)}
          style={[
            styles.card,
            theme.shadow(3),
            { backgroundColor: colors.surface },
          ]}
        >
          <View
            style={[
              styles.badge,
              theme.shadow(2),
              {
                backgroundColor:
                  tone === 'danger' ? colors.error : colors.success,
                borderColor: colors.surface,
              },
            ]}
          >
            <Icon name={icon} size={30} color="#FFFFFF" />
          </View>
          <AppText variant="h2" style={styles.text}>
            {title}
          </AppText>
          <AppText
            variant="body"
            color={colors.textSecondary}
            style={styles.text}
          >
            {body}
          </AppText>
          <View style={styles.actions}>
            <ChunkyButton
              label={cancelLabel}
              color="neutral"
              size="md"
              onPress={onCancel}
              style={styles.action}
            />
            <ChunkyButton
              label={confirmLabel}
              color={tone}
              size="md"
              disabled={confirmDisabled}
              onPress={onConfirm}
              style={styles.action}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '84%',
    maxWidth: 360,
    borderRadius: 32,
    alignItems: 'center',
    gap: 10,
    paddingTop: 48,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  badge: {
    position: 'absolute',
    top: -34,
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 14 },
  action: { flex: 1 },
});
