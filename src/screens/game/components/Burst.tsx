import React, { FC, useEffect, useMemo } from 'react';
import { Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import {
  Easing,
  SharedValue,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../../../game';

type BurstProps = {
  /** Mouth of the finished bottle inside the board canvas. */
  x: number;
  y: number;
  color: string;
  /** How high the pieces fly. */
  size?: number;
};

type Piece = { vx: number; vy: number; size: number; spin: number };

const PIECES_PER_COLOR = 7;
const DURATION = 1100;
const PARTY_COLORS = ['#FFE14D', '#FF4FC8', '#3CCBFF', '#B4F000'];

/** Pieces of one colour: shot up out of the mouth, then pulled down. */
const Pieces: FC<{
  pieces: Piece[];
  color: string;
  x: number;
  y: number;
  /** How far gravity pulls a piece down by the end. */
  fall: number;
  t: SharedValue<number>;
}> = ({ pieces, color, x, y, fall, t }) => {
  const path = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    for (const piece of pieces) {
      const px = x + piece.vx * t.value;
      const py = y - piece.vy * t.value + fall * t.value * t.value;
      const w = piece.size * Math.abs(Math.cos(t.value * piece.spin)) + 1;
      p.addRect(Skia.XYWHRect(px - w / 2, py, w, piece.size * 0.7));
    }
    return p.detach();
  });
  return <Path path={path} color={color} />;
};

/**
 * Confetti popping out of a bottle when it gets finished. Drawn inside the
 * board canvas. Mount with a new key to replay.
 */
export const Burst: FC<BurstProps> = ({ x, y, color, size = 110 }) => {
  const t = useSharedValue(0);
  const groups = useMemo(() => {
    const rng = createRng(Math.round(x * 31 + y));
    return [color, ...PARTY_COLORS].map(groupColor => ({
      color: groupColor,
      pieces: Array.from({ length: PIECES_PER_COLOR }, () => ({
        vx: (rng() - 0.5) * size * 2,
        vy: size * (0.9 + rng() * 1.3),
        size: 4 + rng() * 5,
        spin: 6 + rng() * 10,
      })),
    }));
  }, [x, y, color, size]);

  useEffect(() => {
    t.value = withTiming(1, {
      duration: DURATION,
      easing: Easing.out(Easing.quad),
    });
  }, [t]);

  const ringR = useDerivedValue(() => t.value * size * 0.7);
  const ringOpacity = useDerivedValue(() => Math.max(0, 1 - t.value * 1.8));
  const opacity = useDerivedValue(() => Math.min(1, (1 - t.value) * 3));

  return (
    <Group opacity={opacity}>
      <Circle
        cx={x}
        cy={y}
        r={ringR}
        color={color}
        style="stroke"
        strokeWidth={4}
        opacity={ringOpacity}
      />
      {groups.map(g => (
        <Pieces key={g.color} {...g} x={x} y={y} fall={size * 2} t={t} />
      ))}
    </Group>
  );
};
