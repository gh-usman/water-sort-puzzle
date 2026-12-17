import React, { FC, useEffect } from 'react';
import { Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type BurstProps = {
  /** Centre of the burst inside the board canvas. */
  x: number;
  y: number;
  color: string;
  size?: number;
};

const PARTICLES = 14;
const DURATION = 650;

/**
 * Small sparkle when a tube gets completed. Drawn inside the board canvas.
 * Mount with a new key to replay.
 */
export const Burst: FC<BurstProps> = ({ x, y, color, size = 70 }) => {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withTiming(1, {
      duration: DURATION,
      easing: Easing.out(Easing.cubic),
    });
  }, [t]);

  const path = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    const radius = t.value * size * 0.85;
    const dot = 4 * (1 - t.value) + 1;
    for (let i = 0; i < PARTICLES; i++) {
      const a = (i / PARTICLES) * Math.PI * 2;
      const r = radius * (i % 2 === 0 ? 1 : 0.7);
      p.addCircle(x + Math.cos(a) * r, y + Math.sin(a) * r, dot);
    }
    return p.detach();
  });
  const ringR = useDerivedValue(() => t.value * size * 0.6);
  const opacity = useDerivedValue(() => 1 - t.value);

  return (
    <Group opacity={opacity}>
      <Circle
        cx={x}
        cy={y}
        r={ringR}
        color={color}
        style="stroke"
        strokeWidth={3}
      />
      <Path path={path} color={color} />
    </Group>
  );
};
