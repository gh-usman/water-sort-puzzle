import React, { FC, memo, useMemo } from 'react';
import { Canvas, Group, Path, Rect, Skia } from '@shopify/react-native-skia';

type MiniTubeProps = {
  /** Liquid colours, bottom to top (up to 4). */
  colors: readonly string[];
  width?: number;
  height?: number;
  glass?: string;
  border?: string;
};

/** Small decorative tube for menus and theme previews. */
const MiniTubeBase: FC<MiniTubeProps> = ({
  colors,
  width = 26,
  height = 84,
  glass = 'rgba(255,255,255,0.55)',
  border = 'rgba(255,255,255,0.9)',
}) => {
  const r = width / 2;
  const path = useMemo(
    () =>
      Skia.Path.MakeFromSVGString(
        `M1 1 H${width - 1} V${height - r} A${r - 1} ${r - 1} 0 0 1 1 ${
          height - r
        } Z`,
      )!,
    [width, height, r],
  );
  const seg = (height - height * 0.12 - 2) / 4;
  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Group clip={path}>
        <Rect x={0} y={0} width={width} height={height} color={glass} />
        {colors.slice(0, 4).map((c, i) => (
          <Rect
            key={i}
            x={0}
            y={height - 1 - (i + 1) * seg}
            width={width}
            height={seg + 0.5}
            color={c}
          />
        ))}
        <Rect
          x={width * 0.18}
          y={height * 0.08}
          width={width * 0.14}
          height={height * 0.55}
          color="rgba(255,255,255,0.45)"
        />
      </Group>
      <Path path={path} style="stroke" strokeWidth={2} color={border} />
    </Canvas>
  );
};

export const MiniTube = memo(MiniTubeBase);
