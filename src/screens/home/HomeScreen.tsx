import React, { FC, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AppText,
  ChunkyButton,
  CoinBadge,
  Icon,
  MiniTube,
  RoundButton,
  ScreenContainer,
} from '../../components';
import { bonusNumber, isBonusLevel, levelToPlay } from '../../game';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { useProgressStore } from '../../store';
import { liquidColors } from '../../util/theme';
import { homeStrings } from './homeStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const [RED, BLUE, YELLOW, GREEN, PURPLE, ORANGE, PINK, SKY] = liquidColors;
const LOGO_TUBES = [
  [PURPLE, SKY, PINK, YELLOW],
  [ORANGE, ORANGE, ORANGE, ORANGE],
  [BLUE, GREEN, RED],
  [PINK, PINK, PURPLE, SKY],
];

/** One logo tube that bobs gently, each a little out of step. */
const BobbingTube: FC<{
  colors: string[];
  index: number;
  active: boolean;
}> = ({ colors, index, active }) => {
  const y = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      cancelAnimation(y);
      return;
    }
    y.value = withDelay(
      index * 220,
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [y, index, active]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${(index - 1.5) * 6}deg` }],
  }));
  return (
    <Animated.View style={style}>
      <MiniTube colors={colors} width={44} height={140} />
    </Animated.View>
  );
};

export const HomeScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const { colors } = theme;
  const playLevel = useProgressStore(s =>
    levelToPlay(s.unlockedLevel, s.stars),
  );
  const titleShadow = theme.isDark ? '#C2410C' : colors.primarySoft;
  const pulse = useSharedValue(1);
  // Home stays mounted under other screens: animate only while visible.
  const focused = useIsFocused();

  useEffect(() => {
    if (!focused) {
      cancelAnimation(pulse);
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
  }, [pulse, focused]);
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <CoinBadge />
      </View>

      <View style={styles.center}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.tubes}>
          {LOGO_TUBES.map((c, i) => (
            <BobbingTube key={i} colors={c} index={i} active={focused} />
          ))}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(120).duration(500)}
          style={styles.logo}
        >
          <AppText
            variant="hero"
            color={theme.isDark ? colors.star : colors.primary}
            style={[
              styles.logoText,
              { textShadowColor: titleShadow },
            ]}
          >
            {homeStrings.titleTop}
          </AppText>
          <AppText
            variant="hero"
            color={colors.secondary}
            style={[
              styles.logoText,
              styles.logoBottom,
              { textShadowColor: colors.secondarySoft },
            ]}
          >
            {homeStrings.titleBottom}
          </AppText>
          <View style={[styles.tag, { backgroundColor: colors.textPrimary }]}>
            <AppText
              variant="caption"
              color={colors.background}
              style={styles.tagText}
            >
              {homeStrings.tag}
            </AppText>
          </View>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInDown.delay(240).duration(500)}
        style={styles.bottom}
      >
        <Animated.View style={pulseStyle}>
          <ChunkyButton
            onPress={() => navigation.navigate('Game', { levelId: playLevel })}
            icon={<Icon name="play" size={26} color="#FFFFFF" />}
            style={styles.play}
          >
            <View>
              <AppText variant="h2" color="#FFFFFF">
                {homeStrings.play}
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.85)">
                {isBonusLevel(playLevel)
                  ? `${homeStrings.bonus} ${bonusNumber(playLevel)}`
                  : `${homeStrings.level} ${playLevel}`}
              </AppText>
            </View>
          </ChunkyButton>
        </Animated.View>

        <View style={styles.menu}>
          <RoundButton
            icon="grid"
            size={60}
            color="secondary"
            label={homeStrings.levels}
            onPress={() => navigation.navigate('Levels')}
          />
          <RoundButton
            icon="palette"
            size={60}
            color="warning"
            label={homeStrings.themes}
            onPress={() => navigation.navigate('Themes')}
          />
          <RoundButton
            icon="gear"
            size={60}
            label={homeStrings.settings}
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </Animated.View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tubes: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-end',
    marginBottom: 22,
  },
  logo: { alignItems: 'center' },
  logoText: {
    textShadowOffset: { width: 0, height: 5 },
    textShadowRadius: 0,
    fontSize: 56,
    lineHeight: 60,
  },
  logoBottom: { marginTop: -6 },
  tag: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    transform: [{ rotate: '-3deg' }],
  },
  tagText: { letterSpacing: 3, fontWeight: '900' },
  bottom: { paddingBottom: 18, gap: 26 },
  play: { alignSelf: 'center', minWidth: 230 },
  menu: { flexDirection: 'row', justifyContent: 'space-evenly' },
});
