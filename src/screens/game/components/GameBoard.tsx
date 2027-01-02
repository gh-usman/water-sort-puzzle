import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { Canvas, RoundedRect } from '@shopify/react-native-skia';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Board, checkPour, ColorId, isTubeComplete } from '../../../game';
import { feedback } from '../../../services/feedback';
import { ActiveHint } from '../../../store';
import { BottleShape } from '../../../util/bottle';
import { liquidColors } from '../../../util/theme';
import {
  computeBoardLayout,
  computePourPose,
  liquidMetrics,
} from '../utils/boardLayout';
import { Burst } from './Burst';
import { TubeView } from './TubeView';

type GameBoardProps = {
  board: Board;
  shape: BottleShape;
  /** Hidden segments per tube on a mystery level. */
  hiddenCounts?: readonly number[];
  /** Board is locked (won or a modal is open). */
  disabled?: boolean;
  /** Apply the move to the game state; called when the liquid has landed. */
  onMove: (from: number, to: number) => void;
  /** Told when a pour starts and ends, so the screen can lock its buttons. */
  onBusyChange?: (busy: boolean) => void;
  /** Tubes to glow for a hint. */
  hint?: ActiveHint | null;
};

type Stream = {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
};

type ActivePour = {
  from: number;
  to: number;
  amount: number;
  color: ColorId;
  stream: Stream;
  /** Move already applied to the board; the source tube is only flying back. */
  committed: boolean;
};
type BurstInfo = { key: number; x: number; y: number; color: string };

const MOVE_MS = 260;
const RETURN_MS = 280;
const STREAM_MS = 90;
const pourDuration = (amount: number) => 240 + amount * 110;
const moveEasing = Easing.inOut(Easing.cubic);

/**
 * The canvas is bigger than the board by this share of a tube's height on
 * every side, so a lifted or tilted tube is never clipped.
 */
const BLEED_RATIO = 0.6;

export const GameBoard: FC<GameBoardProps> = ({
  board,
  shape,
  hiddenCounts,
  disabled = false,
  onMove,
  hint = null,
  onBusyChange,
}) => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [selected, setSelected] = useState<number | null>(null);
  const [pour, setPour] = useState<ActivePour | null>(null);
  const [shakeKeys, setShakeKeys] = useState<Record<number, number>>({});
  const [burst, setBurst] = useState<BurstInfo | null>(null);
  const busy = useRef(false);
  /** Up to two taps made while a pour runs (select + pour); replayed after it. */
  const queuedTaps = useRef<number[]>([]);
  const tapHandler = useRef<(index: number) => void>(() => {});
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  /** Steps of the running pour that must happen on the JS side. */
  const pourSteps = useRef<{ commit: () => void; finish: () => void }>({
    commit: () => {},
    finish: () => {},
  });

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach(clearTimeout);
      activeTimers.clear();
    };
  }, []);

  const progress = useSharedValue(0);
  const poseX = useSharedValue(0);
  const poseY = useSharedValue(0);
  const poseAngle = useSharedValue(0);
  const posedIndex = useSharedValue(-1);
  const streamOpacity = useSharedValue(0);
  const streamScale = useSharedValue(0);

  const layout = useMemo(
    () =>
      size.width > 0 && size.height > 0
        ? computeBoardLayout(board.tubes.length, size.width, size.height)
        : null,
    [board.tubes.length, size.width, size.height],
  );
  const bleed = layout ? layout.tubeHeight * BLEED_RATIO : 0;

  // Undo, restart or an extra tube change the board: drop any selection.
  useEffect(() => setSelected(null), [board]);

  // A hint picks up its source tube for the player.
  useEffect(() => {
    if (hint && !busy.current) {
      setSelected(hint.from);
    }
  }, [hint]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize(prev =>
      prev.width === w && prev.height === h ? prev : { width: w, height: h },
    );
  };

  const shakeTube = (index: number) => {
    feedback.invalid();
    setShakeKeys(keys => ({ ...keys, [index]: (keys[index] ?? 0) + 1 }));
  };

  const commitStep = useCallback(() => pourSteps.current.commit(), []);
  const finishStep = useCallback(() => pourSteps.current.finish(), []);

  const runPour = useCallback(
    (from: number, to: number) => {
      if (!layout) {
        return;
      }
      const check = checkPour(board, from, to);
      if (!check.ok) {
        return;
      }
      busy.current = true;
      onBusyChange?.(true);
      const { tubeWidth, tubeHeight, frames } = layout;
      const pose = computePourPose(
        frames[from],
        frames[to],
        tubeWidth,
        tubeHeight,
        layout.width,
      );
      const liftCompensation = 22 * (tubeHeight / 190); // tube is lifted while selected
      const { segmentHeight, bottomInset } = liquidMetrics(
        tubeHeight,
        board.capacity,
      );
      const surfaceY =
        frames[to].y +
        tubeHeight -
        bottomInset -
        board.tubes[to].length * segmentHeight;
      const streamW = Math.max(tubeWidth * 0.15, 5);
      const color = liquidColors[check.color % liquidColors.length];
      const target = board.tubes[to];
      const willComplete =
        target.length + check.amount === board.capacity &&
        target.every(c => c === check.color);

      pourSteps.current = {
        commit: () => {
          setPour(p => (p ? { ...p, committed: true } : p));
          onMove(from, to);
          setSelected(null);
          if (willComplete) {
            feedback.tubeComplete();
            setBurst({
              key: Date.now(),
              x: frames[to].x + tubeWidth / 2,
              y: frames[to].y,
              color,
            });
          }
        },
        finish: () => {
          setPour(null);
          busy.current = false;
          onBusyChange?.(false);
          const queued = queuedTaps.current;
          queuedTaps.current = [];
          // One tap per frame, so each handler sees the state the last one left.
          queued.forEach((index, n) =>
            schedule(() => tapHandler.current(index), 16 * (n + 1)),
          );
        },
      };

      setPour({
        from,
        to,
        amount: check.amount,
        color: check.color,
        committed: false,
        stream: {
          x: pose.mouth.x - streamW / 2,
          y: pose.mouth.y,
          width: streamW,
          height: Math.max(surfaceY - pose.mouth.y, 0),
          color,
        },
      });

      // The whole pour is one chain of UI-thread animations, so there are no
      // pauses between the steps. JS is only told to commit and to finish.
      const pourMs = pourDuration(check.amount);
      const holdMs = STREAM_MS + pourMs + STREAM_MS;
      const flyThere = { duration: MOVE_MS, easing: moveEasing };
      const flyBack = { duration: RETURN_MS, easing: moveEasing };

      posedIndex.value = from;
      progress.value = 0;
      streamScale.value = 0;
      streamOpacity.value = 0;
      poseX.value = withSequence(
        withTiming(pose.dx, flyThere),
        withDelay(holdMs, withTiming(0, flyBack)),
      );
      poseY.value = withSequence(
        withTiming(pose.dy + liftCompensation, flyThere),
        withDelay(holdMs, withTiming(0, flyBack)),
      );
      poseAngle.value = withSequence(
        withTiming(pose.angle, flyThere),
        withDelay(
          holdMs,
          withTiming(0, flyBack, finished => {
            if (finished) {
              posedIndex.value = -1;
              scheduleOnRN(finishStep);
            }
          }),
        ),
      );
      streamScale.value = withDelay(
        MOVE_MS,
        withTiming(1, { duration: STREAM_MS }),
      );
      streamOpacity.value = withSequence(
        withDelay(MOVE_MS, withTiming(1, { duration: STREAM_MS })),
        withDelay(pourMs, withTiming(0, { duration: STREAM_MS })),
      );
      progress.value = withDelay(
        MOVE_MS + STREAM_MS,
        withTiming(
          1,
          { duration: pourMs, easing: Easing.inOut(Easing.quad) },
          finished => {
            if (finished) {
              scheduleOnRN(commitStep);
            }
          },
        ),
      );
      schedule(feedback.pour, MOVE_MS);
    },
    [
      board,
      layout,
      onMove,
      onBusyChange,
      commitStep,
      finishStep,
      schedule,
      poseAngle,
      poseX,
      poseY,
      posedIndex,
      progress,
      streamOpacity,
      streamScale,
    ],
  );

  const onTubePress = useCallback(
    (index: number) => {
      if (disabled) {
        return;
      }
      if (busy.current) {
        queuedTaps.current = [...queuedTaps.current, index].slice(-2);
        return;
      }
      const tube = board.tubes[index];
      const selectable =
        tube.length > 0 && !isTubeComplete(tube, board.capacity);

      if (selected === null) {
        if (selectable) {
          feedback.select();
          setSelected(index);
        } else if (tube.length > 0) {
          shakeTube(index);
        }
        return;
      }
      if (selected === index) {
        setSelected(null);
        return;
      }
      if (checkPour(board, selected, index).ok) {
        runPour(selected, index);
        return;
      }
      // Not a legal pour: switch to the tapped tube if it can be picked, else shake.
      if (selectable) {
        feedback.select();
        setSelected(index);
      } else {
        shakeTube(selected);
        setSelected(null);
      }
    },
    [board, disabled, runPour, selected],
  );

  tapHandler.current = onTubePress;

  const streamH = useDerivedValue(() =>
    pour ? pour.stream.height * streamScale.value : 0,
  );

  const renderTube = (i: number) => {
    if (!layout) {
      return null;
    }
    const tube = board.tubes[i];
    const frame = layout.frames[i];
    const pouring = pour && !pour.committed;
    const role =
      pouring && pour.from === i
        ? 'source'
        : pouring && pour.to === i
        ? 'target'
        : null;
    return (
      <TubeView
        key={i}
        tube={tube}
        capacity={board.capacity}
        shape={shape}
        hiddenCount={hiddenCounts?.[i] ?? 0}
        x={frame.x + bleed}
        y={frame.y + bleed}
        width={layout.tubeWidth}
        height={layout.tubeHeight}
        selected={selected === i}
        complete={isTubeComplete(tube, board.capacity)}
        role={role}
        index={i}
        posedIndex={posedIndex}
        pourAmount={role ? pour!.amount : 0}
        pourColor={pour?.color ?? 0 /* only drawn while pouring */}
        progress={progress}
        poseX={poseX}
        poseY={poseY}
        poseAngle={poseAngle}
        shakeKey={shakeKeys[i] ?? 0}
        hinted={hint !== null && (hint.from === i || hint.to === i)}
      />
    );
  };

  // Draw the selected (soon to be poured) tube last so it passes over the
  // others; it is already on top before the pour starts.
  const topIndex = pour?.from ?? selected ?? -1;
  const lowerTubes = board.tubes.map((_, i) => i).filter(i => i !== topIndex);

  return (
    <View style={styles.container} onLayout={onLayout}>
      {layout && (
        <View style={{ width: layout.width, height: layout.height }}>
          <Canvas
            pointerEvents="none"
            style={[
              styles.canvas,
              {
                left: -bleed,
                top: -bleed,
                width: layout.width + bleed * 2,
                height: layout.height + bleed * 2,
              },
            ]}
          >
            {lowerTubes.map(renderTube)}
            {pour && (
              <RoundedRect
                x={pour.stream.x + bleed}
                y={pour.stream.y + bleed}
                width={pour.stream.width}
                height={streamH}
                r={pour.stream.width / 2}
                color={pour.stream.color}
                opacity={streamOpacity}
              />
            )}
            {topIndex >= 0 && renderTube(topIndex)}
            {burst && (
              <Burst
                key={burst.key}
                x={burst.x + bleed}
                y={burst.y + bleed}
                color={burst.color}
              />
            )}
          </Canvas>
          {board.tubes.map((tube, i) => {
            const frame = layout.frames[i];
            const complete = isTubeComplete(tube, board.capacity);
            const label =
              tube.length === 0
                ? `Tube ${i + 1}, empty`
                : complete
                ? `Tube ${i + 1}, complete`
                : `Tube ${i + 1}, ${tube.length} of ${board.capacity} filled`;
            return (
              <Pressable
                key={i}
                onPressIn={() => onTubePress(i)}
                hitSlop={{ top: 24, bottom: 16, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={[
                  styles.hit,
                  {
                    left: frame.x,
                    top: frame.y,
                    width: layout.tubeWidth,
                    height: layout.tubeHeight,
                  },
                ]}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hit: { position: 'absolute' },
  canvas: { position: 'absolute' },
});
