import React, { FC, memo, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  RoundedRect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../game/random';
import { useTheme } from '../hooks';
import { withAlpha } from '../util/helper';
import { liquidColors } from '../util/theme';

const BUBBLES = 12;
const LOOP_MS = 18000;
const STARS = 70;
/** Diagonal light streaks on dark themes, as shares of the screen. */
const STREAKS = [
  { x: 0.02, y: 0.16, length: 0.3, width: 26, color: '#FF4FC8' },
  { x: 0.12, y: 0.2, length: 0.2, width: 14, color: '#A033FF' },
  { x: 0.86, y: 0.2, length: 0.26, width: 20, color: '#3CCBFF' },
  { x: 0.04, y: 0.74, length: 0.22, width: 16, color: '#3CCBFF' },
  { x: 0.8, y: 0.8, length: 0.32, width: 28, color: '#A033FF' },
  { x: 0.93, y: 0.72, length: 0.18, width: 12, color: '#FF4FC8' },
];

type BubbleSpec = { x: number; r: number; offset: number; sway: number };

/** One rising bubble. Moves with a native transform only, so it is cheap. */
const Bubble: FC<{
  spec: BubbleSpec;
  t: SharedValue<number>;
  height: number;
  color: string;
}> = memo(({ spec, t, height, color }) => {
  const style = useAnimatedStyle(() => {
    const p = (t.value + spec.offset) % 1;
    return {
      transform: [
        {
          translateX: Math.sin(p * Math.PI * 4 + spec.offset * 6) * spec.sway,
        },
        { translateY: height + 40 - p * (height + 80) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: spec.x - spec.r,
          width: spec.r * 2,
          height: spec.r * 2,
          borderRadius: spec.r,
          borderColor: withAlpha(color, 0.28),
          backgroundColor: withAlpha(color, 0.1),
        },
        style,
      ]}
    />
  );
});

/**
 * Soft gradient with bubbles slowly rising behind every screen.
 * The gradient is a still Skia drawing (drawn once); the bubbles are plain
 * views moved by the native animation system, so the background costs
 * almost nothing per frame. Never takes touches.
 */
export const GameBackground: FC = () => {
  const { width, height } = useWindowDimensions();
  const { colors, isDark } = useTheme();
  const t = useSharedValue(0);
  // Screens under the current one stay mounted: only animate when visible.
  const focused = useIsFocused();

  useEffect(() => {
    if (!focused) {
      cancelAnimation(t);
      return;
    }
    // Carry on from where it stopped, then loop 0 -> 1 forever.
    t.value = withSequence(
      withTiming(1, {
        duration: (1 - t.value) * LOOP_MS,
        easing: Easing.linear,
      }),
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(1, { duration: LOOP_MS, easing: Easing.linear }),
        ),
        -1,
      ),
    );
  }, [t, focused]);

  const bubbles = useMemo(() => {
    const rng = createRng(42);
    return Array.from({ length: BUBBLES }, () => ({
      x: rng() * width,
      r: 6 + rng() * 22,
      offset: rng(),
      sway: 8 + rng() * 18,
    }));
  }, [width]);

  const stars = useMemo(() => {
    const rng = createRng(7);
    const path = Skia.PathBuilder.Make();
    for (let i = 0; i < STARS; i++) {
      path.addCircle(rng() * width, rng() * height, 0.6 + rng() * 1.3);
    }
    return path.detach();
  }, [width, height]);

  const glows = [
    { x: width * 0.1, y: height * 0.12, r: width * 0.7, color: colors.primary },
    {
      x: width * 0.95,
      y: height * 0.6,
      r: width * 0.75,
      color: colors.secondary,
    },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        <Rect x={0} y={0} width={width} height={height}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, height)}
            colors={colors.backgroundGradient}
          />
        </Rect>
        {glows.map(g => (
          <Circle key={g.color} cx={g.x} cy={g.y} r={g.r}>
            <RadialGradient
              c={vec(g.x, g.y)}
              r={g.r}
              colors={[
                withAlpha(g.color, isDark ? 0.4 : 0.22),
                withAlpha(g.color, 0),
              ]}
            />
          </Circle>
        ))}
        {isDark &&
          STREAKS.map(s => {
            const origin = vec(s.x * width, s.y * height);
            return (
              <Group
                key={`${s.x}-${s.y}`}
                origin={origin}
                transform={[{ rotate: Math.PI / 5 }]}
              >
                <RoundedRect
                  x={origin.x - s.width / 2}
                  y={origin.y - (s.length * height) / 2}
                  width={s.width}
                  height={s.length * height}
                  r={s.width / 2}
                  color={withAlpha(s.color, 0.14)}
                />
              </Group>
            );
          })}
        {isDark && <Path path={stars} color="rgba(255,255,255,0.55)" />}
      </Canvas>
      {bubbles.map((spec, i) => (
        <Bubble
          key={i}
          spec={spec}
          t={t}
          height={height}
          color={isDark ? liquidColors[i % 8] : colors.primary}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: { position: 'absolute', top: 0, borderWidth: 2 },
});
