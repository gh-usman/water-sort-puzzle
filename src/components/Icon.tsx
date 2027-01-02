import React, { FC, memo, useMemo } from 'react';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';

/** Simple line icons drawn on a 24 x 24 grid. */
const icons = {
  back: { d: 'M15 4 L7 12 L15 20', fill: false },
  undo: { d: 'M9 4 L4 9 L9 14 M4 9 H14 A6 6 0 0 1 14 21 H9', fill: false },
  restart: {
    d: 'M19.5 12 A7.5 7.5 0 1 1 16.8 6.2 M18 2.5 V7 H13.5',
    fill: false,
  },
  plus: { d: 'M12 5 V19 M5 12 H19', fill: false },
  bulb: {
    d: 'M9.5 21 H14.5 M9 17.5 H15 M12 3 A6 6 0 0 0 8.2 13.6 C9 14.4 9 15.2 9 16 H15 C15 15.2 15 14.4 15.8 13.6 A6 6 0 0 0 12 3 Z',
    fill: false,
  },
  gear: {
    d: 'M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M5.3 5.3 L7.4 7.4 M16.6 16.6 L18.7 18.7 M5.3 18.7 L7.4 16.6 M16.6 7.4 L18.7 5.3 M17 12 A5 5 0 1 1 7 12 A5 5 0 1 1 17 12',
    fill: false,
  },
  play: { d: 'M8 4.5 L19.5 12 L8 19.5 Z', fill: true },
  star: {
    d: 'M12 2.5 L14.9 8.6 L21.6 9.4 L16.7 14 L18 20.7 L12 17.4 L6 20.7 L7.3 14 L2.4 9.4 L9.1 8.6 Z',
    fill: true,
  },
  lock: {
    d: 'M7.5 11 V8 A4.5 4.5 0 0 1 16.5 8 V11 M5 11 H19 V21 H5 Z',
    fill: false,
  },
  palette: {
    d: 'M12 3 A9 9 0 1 0 12 21 C13.6 21 14 19.8 13.4 18.6 C12.8 17.3 13.8 16 15.3 16 H17.5 A3.5 3.5 0 0 0 21 12.5 A9.5 9.5 0 0 0 12 3 Z M7.5 11 H7.6 M10.5 7.2 H10.6 M15 7.5 H15.1',
    fill: false,
  },
  volume: {
    d: 'M4 9.5 H8 L13 5.5 V18.5 L8 14.5 H4 Z M16.5 9 A4 4 0 0 1 16.5 15 M19 6.5 A7.5 7.5 0 0 1 19 17.5',
    fill: false,
  },
  vibrate: {
    d: 'M8.5 4 H15.5 V20 H8.5 Z M4.5 8 V16 M19.5 8 V16 M11 17 H13',
    fill: false,
  },
  home: {
    d: 'M3.5 11 L12 3.5 L20.5 11 M5.5 9.5 V20.5 H18.5 V9.5 M10 20.5 V14.5 H14 V20.5',
    fill: false,
  },
  grid: {
    d: 'M4 4 H10 V10 H4 Z M14 4 H20 V10 H14 Z M4 14 H10 V20 H4 Z M14 14 H20 V20 H14 Z',
    fill: false,
  },
  check: { d: 'M5 12.5 L10 17.5 L19 7', fill: false },
  gamepad: {
    d: 'M8 7 H16 A5 5 0 0 1 21 12 V15.5 A2.5 2.5 0 0 1 16.4 16.8 L15.5 15.5 H8.5 L7.6 16.8 A2.5 2.5 0 0 1 3 15.5 V12 A5 5 0 0 1 8 7 Z M8.5 9.5 V13 M6.8 11.2 H10.2 M15.5 11.2 H15.6',
    fill: false,
  },
  ad: {
    d: 'M3.5 5.5 H20.5 V18.5 H3.5 Z M10 9 L15 12 L10 15 Z',
    fill: false,
  },
  gift: {
    d: 'M4.5 11.5 V20.5 H19.5 V11.5 M3 7.5 H21 V11.5 H3 Z M12 7.5 V20.5 M12 7.5 C10.5 3 6 2.5 6.5 5.5 C6.8 7 9 7.5 12 7.5 C15 7.5 17.2 7 17.5 5.5 C18 2.5 13.5 3 12 7.5',
    fill: false,
  },
  close: { d: 'M6 6 L18 18 M18 6 L6 18', fill: false },
  trash: {
    d: 'M4 7 H20 M9 7 V4.5 H15 V7 M6.5 7 L7.5 20.5 H16.5 L17.5 7',
    fill: false,
  },
} as const;

export type IconName = keyof typeof icons;

type IconProps = {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
};

const IconBase: FC<IconProps> = ({
  name,
  size = 24,
  color,
  strokeWidth = 2.4,
}) => {
  const { d, fill } = icons[name];
  const path = useMemo(() => Skia.Path.MakeFromSVGString(d)!, [d]);
  const scale = size / 24;
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Path
        path={path}
        color={color}
        style={fill ? 'fill' : 'stroke'}
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
        transform={[{ scale }]}
      />
    </Canvas>
  );
};

export const Icon = memo(IconBase);
