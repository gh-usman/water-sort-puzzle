import React, { FC, memo } from 'react';
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  vec,
} from '@shopify/react-native-skia';

/** A small gold coin drawn with Skia. */
const CoinBase: FC<{ size?: number }> = ({ size = 22 }) => {
  const r = size / 2;
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Circle cx={r} cy={r} r={r} color="#E89B0C" />
      <Circle cx={r} cy={r - size * 0.04} r={r * 0.9}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, size)}
          colors={['#FFE27A', '#FFB020']}
        />
      </Circle>
      <Circle
        cx={r}
        cy={r}
        r={r * 0.58}
        color="#F0A30A"
        style="stroke"
        strokeWidth={size * 0.08}
      />
      <Group opacity={0.8}>
        <Circle cx={r * 0.7} cy={r * 0.62} r={size * 0.08} color="#FFFFFF" />
      </Group>
    </Canvas>
  );
};

export const Coin = memo(CoinBase);
