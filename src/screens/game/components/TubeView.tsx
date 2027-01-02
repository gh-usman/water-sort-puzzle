import React, { FC, memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Circle,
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
  cancelAnimation,
  Easing,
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
import {
  BottleShape,
  bottlePath,
  corkPath,
  LIP_RATIO,
  LIP_WIDTH_RATIO,
  swirlPath,
} from '../../../util/bottle';
import { shade } from '../../../util/helper';
import { liquidColors } from '../../../util/theme';
import { liquidMetrics } from '../utils/boardLayout';

export type PourRole = 'source' | 'target' | null;

type TubeViewProps = {
  tube: Tube;
  capacity: number;
  shape: BottleShape;
  /** Segments at the bottom whose colour is still a secret (mystery levels). */
  hiddenCount: number;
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
const STROKE = 2.5;
const SWIRL_MS = 1100;
const HIDDEN_COLORS = ['#3B3560', '#322C54'];
const GOLD = '#FFD84D';
/** Soft halo made of wide see-through strokes: far cheaper than a blur. */
const HALO = [
  { width: 15, opacity: 0.12 },
  { width: 10, opacity: 0.2 },
  { width: 6, opacity: 0.45 },
];
/** Twinkles around a finished bottle, as shares of its width and height. */
const SPARKLES = [
  { x: -0.13, y: 0.3, r: 0.035 },
  { x: 1.12, y: 0.2, r: 0.045 },
  { x: 1.15, y: 0.62, r: 0.03 },
  { x: -0.14, y: 0.74, r: 0.045 },
  { x: 0.9, y: 1.03, r: 0.03 },
];

/** A "?" drawn around the origin, about 10 units high. */
const QUESTION_MARK = Skia.Path.MakeFromSVGString(
  'M-2.6 -2.6 A2.6 2.6 0 1 1 1.2 -0.3 Q0 0.4 0 1.8 M0 4.4 V4.5',
)!;

/** Ribbon of light that runs up a bottle once, when it gets finished. */
const Swirl: FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = useSharedValue(0);
  const path = useMemo(
    () => Skia.Path.MakeFromSVGString(swirlPath(width, height))!,
    [width, height],
  );
  useEffect(() => {
    t.value = withTiming(1, {
      duration: SWIRL_MS,
      easing: Easing.inOut(Easing.quad),
    });
  }, [t]);
  const start = useDerivedValue(() => Math.max(0, t.value * 1.6 - 0.6));
  const end = useDerivedValue(() => Math.min(1, t.value * 1.6));
  return (
    <Group style="stroke" strokeCap="round">
      <Path
        path={path}
        start={start}
        end={end}
        strokeWidth={6}
        color={GOLD}
        opacity={0.45}
      />
      <Path
        path={path}
        start={start}
        end={end}
        strokeWidth={2}
        color="#FFFBE0"
      />
    </Group>
  );
};

/**
 * One bottle, drawn as a group inside the board's single Skia canvas.
 * Every movement (lift, shake, pour pose, pop) runs on the UI thread,
 * so nothing re-renders while it animates.
 */
const TubeViewBase: FC<TubeViewProps> = ({
  tube,
  capacity,
  shape,
  hiddenCount,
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
  const { segmentHeight, bottomInset } = liquidMetrics(height, capacity);
  const bulge = width * 0.085;

  const paths = useMemo(
    () => ({
      outline: Skia.Path.MakeFromSVGString(
        bottlePath(shape, width, height, STROKE / 2),
      )!,
      inner: Skia.Path.MakeFromSVGString(
        bottlePath(shape, width, height, STROKE),
      )!,
      cork: Skia.Path.MakeFromSVGString(corkPath(width, height))!,
    }),
    [shape, width, height],
  );

  const liftRatio = height / 190;
  const lift = useSharedValue(0);
  const shake = useSharedValue(0);
  const pop = useSharedValue(1);
  const glow = useSharedValue(0);
  const corkDrop = useSharedValue(0);
  const wasComplete = useRef(complete);
  const [swirling, setSwirling] = useState(false);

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

  // Celebrate only a bottle finished just now, not one loaded from a save.
  useEffect(() => {
    const justFinished = complete && !wasComplete.current;
    wasComplete.current = complete;
    if (!justFinished) {
      setSwirling(false);
      return;
    }
    setSwirling(true);
    pop.value = withSequence(
      withTiming(1.1, { duration: 140 }),
      withSpring(1, theme.motion.spring),
    );
    corkDrop.value = -height * 0.22;
    corkDrop.value = withTiming(0, {
      duration: 420,
      easing: Easing.bounce,
    });
    const timer = setTimeout(() => setSwirling(false), SWIRL_MS + 100);
    return () => clearTimeout(timer);
  }, [complete, pop, corkDrop, height, theme.motion.spring]);

  const transform = useDerivedValue(() => {
    const posed = posedIndex.value === index;
    return [
      { translateX: shake.value + (posed ? poseX.value : 0) },
      { translateY: lift.value + (posed ? poseY.value : 0) },
      { rotate: (posed ? poseAngle.value : 0) * DEG },
      { scale: pop.value },
    ];
  });
  const corkTransform = useDerivedValue(() => [{ translateY: corkDrop.value }]);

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
  const surfaceY = useDerivedValue(
    () =>
      height - bottomInset - (stableCount + movingUnits.value) * segmentHeight,
  );
  const movingH = useDerivedValue(() => movingUnits.value * segmentHeight);
  const surfaceOvalY = useDerivedValue(() => surfaceY.value - bulge);
  const surfaceOpacity = useDerivedValue(() =>
    stableCount + movingUnits.value > 0.02 ? 1 : 0,
  );
  const topColor =
    role !== null ? pourColor : stableCount > 0 ? tube[stableCount - 1] : null;

  const borderColor = selected
    ? colors.tubeSelected
    : complete
    ? GOLD
    : colors.tubeBorder;
  const lipWidth = width * LIP_WIDTH_RATIO;
  const lipHeight = height * LIP_RATIO + 1;
  const questionScale = Math.min(segmentHeight * 0.06, 2);

  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Group origin={vec(width / 2, height / 2)} transform={transform}>
        {(complete || selected) &&
          HALO.map(ring => (
            <Path
              key={ring.width}
              path={paths.outline}
              style="stroke"
              strokeWidth={ring.width}
              color={borderColor}
              opacity={ring.opacity}
            />
          ))}
        <Group clip={paths.inner}>
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            color={colors.tubeGlass}
          />
          {stable.map((c, i) => {
            const hidden = i < hiddenCount;
            const bottom = height - bottomInset - i * segmentHeight;
            return (
              <Group key={i} color={hidden ? HIDDEN_COLORS[i % 2] : colorOf(c)}>
                <Rect
                  x={0}
                  y={bottom - segmentHeight}
                  width={width}
                  height={segmentHeight + (i === 0 ? bottomInset : 0.5)}
                />
                {/* the edge between two colours curves, as in a round bottle */}
                <Oval
                  x={0}
                  y={bottom - bulge}
                  width={width}
                  height={bulge * 2}
                />
                {hidden && (
                  <Path
                    path={QUESTION_MARK}
                    style="stroke"
                    strokeWidth={1.7}
                    strokeCap="round"
                    color="rgba(255,255,255,0.75)"
                    transform={[
                      { translateX: width / 2 },
                      { translateY: bottom - segmentHeight / 2 + bulge / 2 },
                      { scale: questionScale },
                    ]}
                  />
                )}
              </Group>
            );
          })}
          {/* Only while pouring, and swapped in the same render as the
              new stable segments, so the tube never shows a stale frame. */}
          {role !== null && (
            <Rect
              x={0}
              y={surfaceY}
              width={width}
              height={movingH}
              color={colorOf(pourColor)}
            />
          )}
          {topColor !== null && (
            <Oval
              x={STROKE}
              y={surfaceOvalY}
              width={width - STROKE * 2}
              height={bulge * 2}
              color={shade(colorOf(topColor), 0.35)}
              opacity={surfaceOpacity}
            />
          )}
          {/* light from the left, shade on the right: the bottle looks round */}
          <Rect x={0} y={0} width={width} height={height}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(width, 0)}
              positions={[0, 0.3, 0.65, 1]}
              colors={['#FFFFFF38', '#FFFFFF10', '#00000000', '#00000048']}
            />
          </Rect>
          <RoundedRect
            x={width * 0.17}
            y={height * 0.31}
            width={Math.max(width * 0.1, 3)}
            height={height * 0.36}
            r={width * 0.05}
            color={colors.tubeHighlight}
            opacity={0.65}
          />
          <RoundedRect
            x={width * 0.17}
            y={height * 0.7}
            width={Math.max(width * 0.1, 3)}
            height={height * 0.07}
            r={width * 0.05}
            color={colors.tubeHighlight}
            opacity={0.5}
          />
        </Group>
        <Path
          path={paths.outline}
          style="stroke"
          strokeWidth={STROKE}
          strokeJoin="round"
          color={borderColor}
        />
        <Path
          path={paths.outline}
          style="stroke"
          strokeWidth={STROKE * 2.4}
          color={colors.star}
          opacity={glow}
        />
        {complete && (
          <Path path={paths.cork} transform={corkTransform}>
            <LinearGradient
              start={vec(width * 0.27, 0)}
              end={vec(width * 0.73, 0)}
              colors={['#F7A94B', '#D9782A', '#A9531A']}
            />
          </Path>
        )}
        <RoundedRect
          x={(width - lipWidth) / 2}
          y={0}
          width={lipWidth}
          height={lipHeight}
          r={lipHeight * 0.45}
          color={borderColor}
        />
        <RoundedRect
          x={(width - lipWidth) / 2 + lipWidth * 0.12}
          y={lipHeight * 0.2}
          width={lipWidth * 0.3}
          height={lipHeight * 0.28}
          r={2}
          color="rgba(255,255,255,0.85)"
        />
        {complete &&
          SPARKLES.map(s => (
            <Circle
              key={s.y}
              cx={s.x * width}
              cy={s.y * height}
              r={s.r * width}
              color="#FFF3B0"
            />
          ))}
        {swirling && <Swirl width={width} height={height} />}
      </Group>
    </Group>
  );
};

export const TubeView = memo(TubeViewBase);
