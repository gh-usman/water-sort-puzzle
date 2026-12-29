import React, { FC, memo, useEffect, useMemo } from 'react';
import {
  Group,
  LinearGradient,
  Path,
  Rect,
  RoundedRect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import {
  cancelAnimation,
  SharedValue,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { ColorId, Tube } from '../../../game';
import { useTheme } from '../../../hooks';
import { liquidColors } from '../../../util/theme';
import { liquidMetrics } from '../utils/boardLayout';

export type PourRole = 'source' | 'target' | null;

type TubeViewProps = {
  tube: Tube;
  capacity: number;
  /** Top-left corner inside the board canvas. */
  x: number;
  y: number;
  width: number;
  height: number;
  selected: boolean;
  complete: boolean;
  role: PourRole;
  index: number;
  /**
   * Index of the tube that follows the pour pose, or -1. A shared value, so
   * the tube starts moving on the very first frame, before React re-renders.
   */
  posedIndex: SharedValue<number>;
  pourAmount: number;
  pourColor: ColorId;
  /** 0..1 during the pour, shared by source and target. */
  progress: SharedValue<number>;
  /** Pose of the source tube while pouring (angle in degrees). */
  poseX: SharedValue<number>;
  poseY: SharedValue<number>;
  poseAngle: SharedValue<number>;
  /** Changes each time this tube should shake. */
  shakeKey: number;
  /** Part of the current hint: glows. */
  hinted: boolean;
};

const colorOf = (id: ColorId) => liquidColors[id % liquidColors.length];
const DEG = Math.PI / 180;

const glassPath = (w: number, h: number) => {
  const r = w / 2;
  return Skia.Path.MakeFromSVGString(
    `M0 0 H${w} V${h - r} A${r} ${r} 0 0 1 0 ${h - r} Z`,
  )!;
};

/**
 * One tube, drawn as a group inside the board's single Skia canvas.
 * Every movement (lift, shake, pour pose, pop) runs on the UI thread,
 * so nothing re-renders while it animates.
 */
const TubeViewBase: FC<TubeViewProps> = ({
  tube,
  capacity,
  x,
  y,
  width,
  height,
  selected,
  complete,
  role,
  index,
  posedIndex,
  pourAmount,
  pourColor,
  progress,
  poseX,
  poseY,
  poseAngle,
  shakeKey,
  hinted,
}) => {
  const theme = useTheme();
  const { colors, tubeSize } = theme;
  const stroke = 2.5;
  const innerW = width - stroke * 2;
  const innerH = height - stroke;
  const { segmentHeight, bottomInset } = liquidMetrics(innerH, capacity);

  const outline = useMemo(
    () => glassPath(width - stroke, height - stroke / 2),
    [width, height],
  );
  const inner = useMemo(() => glassPath(innerW, innerH), [innerW, innerH]);

  const liftRatio = height / 190;
  const lift = useSharedValue(0);
  const shake = useSharedValue(0);
  const pop = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (hinted) {
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 450 }),
          withTiming(0.25, { duration: 450 }),
        ),
        -1,
      );
    } else {
      cancelAnimation(glow);
      glow.value = withTiming(0, { duration: 150 });
    }
  }, [hinted, glow]);

  useEffect(() => {
    lift.value = withSpring(
      selected ? -tubeSize.liftOnSelect * liftRatio : 0,
      theme.motion.spring,
    );
  }, [selected, lift, tubeSize.liftOnSelect, liftRatio, theme.motion.spring]);

  useEffect(() => {
    if (shakeKey === 0) {
      return;
    }
    shake.value = withSequence(
      withTiming(-7, { duration: 50 }),
      withTiming(7, { duration: 70 }),
      withTiming(-5, { duration: 60 }),
      withTiming(4, { duration: 60 }),
      withTiming(0, { duration: 50 }),
    );
  }, [shakeKey, shake]);

  useEffect(() => {
    if (complete) {
      pop.value = withSequence(
        withTiming(1.08, { duration: 140 }),
        withSpring(1, theme.motion.spring),
      );
    }
  }, [complete, pop, theme.motion.spring]);

  const transform = useDerivedValue(() => {
    const posed = posedIndex.value === index;
    return [
      { translateX: shake.value + (posed ? poseX.value : 0) },
      { translateY: lift.value + (posed ? poseY.value : 0) },
      { rotate: (posed ? poseAngle.value : 0) * DEG },
      { scale: pop.value },
    ];
  });

  // Liquid that does not move during this pour.
  const stableCount =
    role === 'source' ? tube.length - pourAmount : tube.length;
  const stable = tube.slice(0, stableCount);

  // The part that drains (source) or fills (target).
  const movingUnits = useDerivedValue(() => {
    if (role === null) {
      return 0;
    }
    return role === 'source'
      ? pourAmount * (1 - progress.value)
      : pourAmount * progress.value;
  });
  const movingY = useDerivedValue(
    () =>
      innerH - bottomInset - (stableCount + movingUnits.value) * segmentHeight,
  );
  const movingH = useDerivedValue(() => movingUnits.value * segmentHeight);

  const borderColor = selected
    ? colors.tubeSelected
    : complete
    ? colors.success
    : colors.tubeBorder;

  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Group origin={vec(width / 2, height / 2)} transform={transform}>
        <Group transform={[{ translateX: stroke }]}>
          <Group clip={inner}>
            <Rect
              x={0}
              y={0}
              width={innerW}
              height={innerH}
              color={colors.tubeGlass}
            />
            {stable.map((c, i) => (
              <Rect
                key={i}
                x={0}
                y={innerH - bottomInset - (i + 1) * segmentHeight}
                width={innerW}
                height={segmentHeight + 0.5}
                color={colorOf(c)}
              />
            ))}
            {/* Only while pouring, and swapped in the same render as the
                new stable segments, so the tube never shows a stale frame. */}
            {role !== null && (
              <Rect
                x={0}
                y={movingY}
                width={innerW}
                height={movingH}
                color={colorOf(pourColor)}
              />
            )}
            {/* soft shading so the liquid looks round */}
            <Rect x={0} y={0} width={innerW} height={innerH}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(innerW, 0)}
                colors={[
                  'rgba(255,255,255,0.18)',
                  'rgba(255,255,255,0)',
                  'rgba(0,0,0,0.12)',
                ]}
              />
            </Rect>
          </Group>
          <RoundedRect
            x={innerW * 0.16}
            y={height * 0.08}
            width={Math.max(innerW * 0.12, 3)}
            height={height * 0.55}
            r={4}
            color={colors.tubeHighlight}
            opacity={0.55}
          />
        </Group>
        <Group transform={[{ translateX: stroke / 2 }]}>
          <Path
            path={outline}
            style="stroke"
            strokeWidth={stroke}
            color={borderColor}
          />
          <Path
            path={outline}
            style="stroke"
            strokeWidth={stroke * 2.2}
            color={colors.star}
            opacity={glow}
          />
        </Group>
        <RoundedRect
          x={0}
          y={0}
          width={width}
          height={stroke * 2}
          r={stroke}
          color={borderColor}
        />
      </Group>
    </Group>
  );
};

export const TubeView = memo(TubeViewBase);
