import React, { FC, memo, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Canvas,
  Circle,
  LinearGradient,
  Rect,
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

const BUBBLES = 12;
const LOOP_MS = 18000;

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
          borderColor: withAlpha(color, 0.16),
          backgroundColor: withAlpha(color, 0.06),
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
  const { colors } = useTheme();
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
        {/* big soft glows */}
        <Circle
          cx={width * 0.1}
          cy={height * 0.12}
          r={width * 0.45}
          color={colors.primary}
          opacity={0.08}
        />
        <Circle
          cx={width * 0.95}
          cy={height * 0.55}
          r={width * 0.5}
          color={colors.secondary}
          opacity={0.08}
        />
      </Canvas>
      {bubbles.map((spec, i) => (
        <Bubble
          key={i}
          spec={spec}
          t={t}
          height={height}
          color={colors.primary}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: { position: 'absolute', top: 0, borderWidth: 2 },
});
