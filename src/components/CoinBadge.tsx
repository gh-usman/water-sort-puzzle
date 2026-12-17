import React, { FC, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks';
import { useProgressStore } from '../store/useProgressStore';
import { AppText } from './AppText';
import { Coin } from './Coin';

/** The player's coin total. Bounces whenever it changes. */
export const CoinBadge: FC = () => {
  const theme = useTheme();
  const coins = useProgressStore(s => s.coins);
  const previous = useRef(coins);
  const bump = useSharedValue(1);

  useEffect(() => {
    if (previous.current !== coins) {
      bump.value = withSequence(
        withTiming(1.18, { duration: 120 }),
        withSpring(1),
      );
      previous.current = coins;
    }
  }, [coins, bump]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: bump.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.pill,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        theme.shadow(1),
        style,
      ]}
    >
      <View style={styles.coin}>
        <Coin size={24} />
      </View>
      <AppText variant="counter" style={styles.text}>
        {coins}
      </AppText>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 2,
    paddingRight: 14,
    paddingLeft: 4,
    height: 38,
    gap: 6,
  },
  coin: { marginLeft: 2 },
  text: { fontSize: 18 },
});
