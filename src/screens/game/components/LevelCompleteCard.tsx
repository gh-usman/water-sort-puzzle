import React, { FC, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import {
  AppText,
  ChunkyButton,
  Coin,
  Icon,
  RoundButton,
} from '../../../components';
import { BONUS_EVERY, isBonusLevel, levelsToBonus } from '../../../game';
import { useTheme } from '../../../hooks';
import { gameStrings } from '../gameStrings';

type Props = {
  levelId: number;
  /** Name of the level just won, such as "LEVEL 5". */
  title: string;
  nextIsBonus: boolean;
  moves: number;
  stars: 1 | 2 | 3;
  coins: number;
  doubled: boolean;
  adLoading: boolean;
  /** Starts the ad that doubles the coins. */
  onDouble: () => void;
  onNext: () => void;
  onReplay: () => void;
  onHome: () => void;
};

const BigStar: FC<{ filled: boolean; index: number }> = ({ filled, index }) => {
  const { colors } = useTheme();
  const scale = useSharedValue(0);
  useEffect(() => {
    scale.value = withDelay(
      500 + index * 220,
      withSequence(
        withTiming(1.35, { duration: 180 }),
        withSpring(1, { damping: 9 }),
      ),
    );
  }, [scale, index]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: index === 1 ? -14 : 0 },
      { rotate: `${(index - 1) * 14}deg` },
    ],
  }));
  return (
    <Animated.View style={style}>
      <Icon
        name="star"
        size={index === 1 ? 70 : 56}
        color={filled ? colors.star : colors.border}
      />
    </Animated.View>
  );
};

/** One step per level, ending at the gift: how close the next bonus is. */
const BonusProgress: FC<{ levelId: number }> = ({ levelId }) => {
  const { colors } = useTheme();
  const left = levelsToBonus(levelId) - 1;
  const reached = left === 0;
  return (
    <View style={styles.bonus}>
      <View style={styles.bonusSteps}>
        {Array.from({ length: BONUS_EVERY }, (_, i) => (
          <View
            key={i}
            style={[
              styles.bonusStep,
              {
                backgroundColor:
                  i < BONUS_EVERY - left ? colors.coin : colors.border,
              },
            ]}
          />
        ))}
        <Icon
          name="gift"
          size={24}
          color={reached ? colors.coin : colors.textMuted}
        />
      </View>
      <AppText variant="caption" color={colors.textSecondary}>
        {reached ? gameStrings.bonusNow : gameStrings.bonusIn(left)}
      </AppText>
    </View>
  );
};

export const LevelCompleteCard: FC<Props> = ({
  levelId,
  title,
  nextIsBonus,
  moves,
  stars,
  coins,
  doubled,
  adLoading,
  onDouble,
  onNext,
  onReplay,
  onHome,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.linear }),
      -1,
    );
  }, [spin]);
  const raysStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(250)}
      style={[
        StyleSheet.absoluteFill,
        styles.backdrop,
        { backgroundColor: colors.overlay },
      ]}
    >
      <Animated.View style={[styles.rays, raysStyle]} pointerEvents="none">
        {Array.from({ length: 12 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.ray,
              {
                backgroundColor: colors.star,
                transform: [{ rotate: `${i * 30}deg` }, { translateY: -170 }],
              },
            ]}
          />
        ))}
      </Animated.View>

      <Animated.View
        entering={ZoomIn.duration(320).delay(120)}
        style={[
          styles.card,
          theme.shadow(3),
          { backgroundColor: colors.surface },
        ]}
      >
        <View
          style={[
            styles.ribbon,
            { backgroundColor: colors.primary },
            theme.shadow(2),
          ]}
        >
          <AppText variant="h2" color="#FFFFFF" style={styles.ribbonText}>
            {isBonusLevel(levelId)
              ? gameStrings.bonusWonTitle
              : gameStrings.wonTitle}
          </AppText>
        </View>

        <View style={styles.stars}>
          {[0, 1, 2].map(i => (
            <BigStar key={i} index={i} filled={i < stars} />
          ))}
        </View>

        <AppText variant="body" color={colors.textSecondary}>
          {`${title}  ·  ${moves} ${gameStrings.moves.toLowerCase()}`}
        </AppText>

        <Animated.View
          entering={ZoomIn.delay(1200).duration(260)}
          style={[styles.reward, { backgroundColor: colors.primarySoft }]}
        >
          <Coin size={28} />
          <AppText variant="h2">{`+${coins}`}</AppText>
        </Animated.View>

        {!doubled && (
          <Animated.View entering={ZoomIn.delay(1400).duration(260)}>
            <ChunkyButton
              label={
                adLoading ? gameStrings.adLoading : gameStrings.doubleCoins
              }
              color="warning"
              size="md"
              disabled={adLoading}
              onPress={onDouble}
              icon={<Icon name="ad" size={20} color="#FFFFFF" />}
              style={styles.double}
            />
          </Animated.View>
        )}

        {!isBonusLevel(levelId) && <BonusProgress levelId={levelId} />}

        <View style={styles.actions}>
          <RoundButton
            icon="home"
            size={54}
            onPress={onHome}
            accessibilityLabel="Home"
          />
          <ChunkyButton
            label={nextIsBonus ? gameStrings.playBonus : gameStrings.next}
            onPress={onNext}
            color={nextIsBonus ? 'warning' : 'success'}
            style={styles.next}
            icon={
              <Icon
                name={nextIsBonus ? 'gift' : 'play'}
                size={20}
                color="#FFFFFF"
              />
            }
          />
          <RoundButton
            icon="restart"
            size={54}
            onPress={onReplay}
            accessibilityLabel="Replay"
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  backdrop: { alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  rays: {
    position: 'absolute',
    width: 1,
    height: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.2,
  },
  ray: { position: 'absolute', width: 28, height: 340, borderRadius: 14 },
  card: {
    width: '86%',
    maxWidth: 380,
    borderRadius: 32,
    alignItems: 'center',
    paddingTop: 44,
    paddingBottom: 22,
    paddingHorizontal: 16,
  },
  ribbon: {
    position: 'absolute',
    top: -24,
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 18,
    transform: [{ rotate: '-2deg' }],
  },
  ribbonText: { letterSpacing: 1.5 },
  stars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginBottom: 12,
    height: 90,
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
  },
  double: { marginTop: 14 },
  bonus: { alignItems: 'center', marginTop: 16, gap: 4 },
  bonusSteps: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bonusStep: { width: 20, height: 8, borderRadius: 4 },
  next: { minWidth: 130 },
});
