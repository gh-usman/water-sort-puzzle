import React, { FC, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  Rect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useIsFocused } from '@react-navigation/native';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../game/random';
import { useTheme } from '../hooks';

const BUBBLES = 14;
const LOOP_MS = 18000;

/**
 * Soft gradient with bubbles slowly rising behind every screen.
 * Pure decoration: drawn on one Skia canvas, never takes touches.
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

  const path = useDerivedValue(() => {
    const b = Skia.PathBuilder.Make();
    for (const bubble of bubbles) {
      const p = (t.value + bubble.offset) % 1;
      const y = height + 40 - p * (height + 80);
      const x =
        bubble.x + Math.sin(p * Math.PI * 4 + bubble.offset * 6) * bubble.sway;
      b.addCircle(x, y, bubble.r);
    }
    return b.detach();
  });

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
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
      <Group opacity={0.14}>
        <Path
          path={path}
          color={colors.primary}
          style="stroke"
          strokeWidth={2}
        />
      </Group>
      <Group opacity={0.06}>
        <Path path={path} color={colors.primary} />
      </Group>
    </Canvas>
  );
};
