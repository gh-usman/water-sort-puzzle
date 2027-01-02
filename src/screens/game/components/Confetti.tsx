import React, { FC, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import {
  Easing,
  SharedValue,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../../../game';
import { liquidColors } from '../../../util/theme';

const PIECES_PER_COLOR = 10;
const COLOR_GROUPS = 8;
const DURATION = 3200;

type Piece = {
  x: number;
  speed: number;
  sway: number;
  phase: number;
  size: number;
  delay: number;
};

const makePieces = (width: number, seed: number): Piece[][] => {
  const rng = createRng(seed);
  return Array.from({ length: COLOR_GROUPS }, () =>
    Array.from({ length: PIECES_PER_COLOR }, () => ({
      x: rng() * width,
      speed: 1 + rng() * 0.6, // >= 1 so every piece leaves the screen
      sway: 10 + rng() * 26,
      phase: rng() * Math.PI * 2,
      size: 7 + rng() * 8,
      delay: rng() * 0.25,
    })),
  );
};

const ConfettiGroup: FC<{
  pieces: Piece[];
  color: string;
  t: SharedValue<number>;
  height: number;
}> = ({ pieces, color, t, height }) => {
  const path = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    for (const piece of pieces) {
      const local = Math.max(0, t.value - piece.delay) / (1 - piece.delay);
      const y = -20 + local * piece.speed * (height + 60);
      const x = piece.x + Math.sin(local * 9 + piece.phase) * piece.sway;
      const w = piece.size * Math.abs(Math.cos(local * 12 + piece.phase)) + 2;
      if (piece.size > 11) {
        p.addOval(Skia.XYWHRect(x, y, w, piece.size * 0.8));
      } else {
        p.addRect(Skia.XYWHRect(x, y, w, piece.size * 0.6));
      }
    }
    return p.detach();
  });
  return <Path path={path} color={color} />;
};

/** Full-screen confetti rain for a won level. */
export const Confetti: FC<{ seed?: number }> = ({ seed = 7 }) => {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  const groups = useMemo(() => makePieces(width, seed), [width, seed]);

  useEffect(() => {
    t.value = withTiming(1, { duration: DURATION, easing: Easing.linear });
  }, [t]);

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {groups.map((pieces, i) => (
        <ConfettiGroup
          key={i}
          pieces={pieces}
          color={liquidColors[i]}
          t={t}
          height={height}
        />
      ))}
    </Canvas>
  );
};
