import React, { FC, memo, useMemo } from 'react';
import {
  Canvas,
  Group,
  LinearGradient,
  Oval,
  Path,
  Rect,
  RoundedRect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import {
  BottleShape,
  bottlePath,
  FULL_LINE_RATIO,
  LIP_RATIO,
  LIP_WIDTH_RATIO,
} from '../util/bottle';
import { shade } from '../util/helper';

type MiniTubeProps = {
  /** Liquid colours, bottom to top (up to 4). */
  colors: readonly string[];
  width?: number;
  height?: number;
  glass?: string;
  border?: string;
  shape?: BottleShape;
};

/** Small decorative bottle for menus and theme previews. */
const MiniTubeBase: FC<MiniTubeProps> = ({
  colors,
  width = 26,
  height = 84,
  glass = 'rgba(200,215,255,0.16)',
  border = 'rgba(215,230,255,0.95)',
  shape = 'classic',
}) => {
  const { outline, inner } = useMemo(
    () => ({
      outline: Skia.Path.MakeFromSVGString(
        bottlePath(shape, width, height, 1),
      )!,
      inner: Skia.Path.MakeFromSVGString(
        bottlePath(shape, width, height, 2.5),
      )!,
    }),
    [shape, width, height],
  );
  const segment = (height * (1 - FULL_LINE_RATIO) - 3) / 4;
  const bulge = width * 0.09;
  const surfaceY = height - 3 - Math.min(colors.length, 4) * segment;
  const lipWidth = width * LIP_WIDTH_RATIO;
  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Group clip={inner}>
        <Rect x={0} y={0} width={width} height={height} color={glass} />
        {colors.slice(0, 4).map((c, i) => (
          <Group key={i} color={c}>
            <Rect
              x={0}
              y={height - 3 - (i + 1) * segment}
              width={width}
              height={i === 0 ? segment + 3 : segment}
            />
            <Oval
              x={0}
              y={height - 3 - i * segment - bulge}
              width={width}
              height={bulge * 2}
            />
          </Group>
        ))}
        {colors.length > 0 && (
          <Oval
            x={1}
            y={surfaceY - bulge}
            width={width - 2}
            height={bulge * 2}
            color={shade(colors[Math.min(colors.length, 4) - 1], 0.35)}
          />
        )}
        <Rect x={0} y={0} width={width} height={height}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(width, 0)}
            colors={['#FFFFFF40', '#FFFFFF00', '#00000038']}
          />
        </Rect>
        <RoundedRect
          x={width * 0.17}
          y={height * 0.32}
          width={width * 0.11}
          height={height * 0.36}
          r={width * 0.05}
          color="rgba(255,255,255,0.55)"
        />
      </Group>
      <Path path={outline} style="stroke" strokeWidth={2} color={border} />
      <RoundedRect
        x={(width - lipWidth) / 2}
        y={0}
        width={lipWidth}
        height={height * LIP_RATIO + 1}
        r={height * LIP_RATIO * 0.45}
        color={border}
      />
    </Canvas>
  );
};

export const MiniTube = memo(MiniTubeBase);
