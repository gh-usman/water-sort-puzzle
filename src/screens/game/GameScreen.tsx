import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import {
  AppText,
  Coin,
  CoinBadge,
  ConfirmPopup,
  RoundButton,
  ScreenContainer,
  Toast,
} from '../../components';
import { canUndo, colorsForLevel, moveCount } from '../../game';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { feedback } from '../../services/feedback';
import {
  ActionResult,
  EXTRA_TUBE_COST,
  HINT_COST,
  useGameStore,
} from '../../store';
import { Confetti } from './components/Confetti';
import { GameBoard } from './components/GameBoard';
import { LevelCompleteCard } from './components/LevelCompleteCard';
import { gameStrings } from './gameStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

/** Let the last pour and tube burst finish before the win card shows. */
const WIN_CARD_DELAY_MS = 900;

const PriceBadge: FC<{ price: number }> = ({ price }) => (
  <>
    <Coin size={13} />
    <AppText variant="caption" color="#FFFFFF" style={styles.price}>
      {price}
    </AppText>
  </>
);

export const GameScreen: FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { colors } = theme;
  const { level, session, status, extraTubeUsed, hint, win } = useGameStore();
  const {
    loadLevel,
    commitMove,
    undoMove,
    restartLevel,
    addExtraTube,
    requestHint,
  } = useGameStore.getState();
  const [showWin, setShowWin] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [askRestart, setAskRestart] = useState(false);
  /**
   * A pour is running: board-changing buttons ignore presses until it ends.
   * A ref, not state, so buttons do not dim and re-render on every pour.
   */
  const pouring = useRef(false);
  const setPouring = useCallback((busy: boolean) => {
    pouring.current = busy;
  }, []);
  const whenIdle = (action: () => void) => () => {
    if (!pouring.current) {
      action();
    }
  };
  const hideToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    loadLevel(route.params.levelId);
  }, [loadLevel, route.params.levelId]);

  useEffect(() => {
    if (status !== 'won') {
      setShowWin(false);
      return;
    }
    const timer = setTimeout(() => {
      feedback.win();
      setShowWin(true);
    }, WIN_CARD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status]);

  if (!level || !session || level.id !== route.params.levelId) {
    return <ScreenContainer />;
  }

  const moves = moveCount(session);
  const locked = status === 'won';
  const goToLevel = (id: number) => navigation.setParams({ levelId: id });

  const explain = (result: ActionResult, okMessage?: string) => {
    const messages: Record<ActionResult, string | undefined> = {
      ok: okMessage,
      'no-coins': gameStrings.noCoins,
      'no-way-forward': gameStrings.noWayForward,
      'not-needed': gameStrings.hintNotNeeded,
      'already-shown': gameStrings.hintAlreadyShown,
    };
    if (result !== 'ok' && result !== 'already-shown') {
      feedback.invalid();
    }
    setToast(messages[result] ?? null);
  };

  const handleRestart = () => {
    if (moves < 3) {
      restartLevel();
      return;
    }
    setAskRestart(true);
  };

  return (
    <View style={styles.root}>
      <ScreenContainer>
        <View style={styles.header}>
          <RoundButton
            icon="back"
            size={46}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
          />
          <View style={styles.titleWrap}>
            <View
              style={[
                styles.levelPill,
                { backgroundColor: colors.primary },
                theme.shadow(2),
              ]}
            >
              <AppText variant="h2" color="#FFFFFF" style={styles.levelText}>
                {`${gameStrings.level} ${level.id}`}
              </AppText>
            </View>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.meta}
            >
              {`${moves} ${gameStrings.moves.toLowerCase()}  ·  ${colorsForLevel(
                level.id,
              )} colours`}
            </AppText>
          </View>
          <CoinBadge />
        </View>

        <View style={styles.boardArea}>
          <GameBoard
            board={session.board}
            disabled={status === 'won'}
            onMove={commitMove}
            hint={hint}
            onBusyChange={setPouring}
          />
        </View>

        {status === 'stuck' && (
          <Animated.View
            entering={FadeInDown}
            exiting={FadeOutDown}
            style={[
              styles.stuck,
              { backgroundColor: colors.error },
              theme.shadow(2),
            ]}
          >
            <AppText variant="bodyBold" color="#FFFFFF">
              {gameStrings.stuckTitle}
            </AppText>
            <AppText variant="caption" color="rgba(255,255,255,0.9)">
              {gameStrings.stuckBody}
            </AppText>
          </Animated.View>
        )}

        <View style={styles.controls}>
          <RoundButton
            icon="undo"
            size={60}
            label={gameStrings.undo}
            badge={session.undosLeft}
            onPress={whenIdle(undoMove)}
            disabled={!canUndo(session) || locked}
          />
          <RoundButton
            icon="restart"
            size={60}
            label={gameStrings.restart}
            onPress={whenIdle(handleRestart)}
            disabled={moves === 0 || locked}
          />
          <RoundButton
            icon="bulb"
            size={60}
            color="warning"
            label={gameStrings.hint}
            badge={<PriceBadge price={HINT_COST} />}
            onPress={whenIdle(() => explain(requestHint()))}
            disabled={locked}
          />
          <RoundButton
            icon="plus"
            size={60}
            color="secondary"
            label={gameStrings.extraTube}
            badge={
              extraTubeUsed ? undefined : <PriceBadge price={EXTRA_TUBE_COST} />
            }
            onPress={whenIdle(() =>
              explain(addExtraTube(), gameStrings.tubeAdded),
            )}
            disabled={extraTubeUsed || locked}
          />
        </View>
      </ScreenContainer>

      <Toast message={toast} onHide={hideToast} />
      <ConfirmPopup
        visible={askRestart}
        icon="restart"
        title={gameStrings.restartTitle}
        body={gameStrings.restartBody}
        cancelLabel={gameStrings.cancel}
        confirmLabel={gameStrings.restart}
        onCancel={() => setAskRestart(false)}
        onConfirm={() => {
          setAskRestart(false);
          restartLevel();
        }}
      />
      {status === 'won' && <Confetti seed={level.id} />}
      {showWin && win && (
        <LevelCompleteCard
          levelId={level.id}
          moves={win.moves}
          stars={win.stars}
          coins={win.coins}
          onNext={() => goToLevel(level.id + 1)}
          onReplay={() => {
            setShowWin(false);
            loadLevel(level.id, true);
          }}
          onHome={() => navigation.popToTop()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWrap: { alignItems: 'center' },
  levelPill: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 16,
    transform: [{ rotate: '-2deg' }],
  },
  levelText: { letterSpacing: 1 },
  meta: { marginTop: 6 },
  boardArea: { flex: 1, justifyContent: 'center' },
  stuck: {
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingTop: 8,
    paddingBottom: 14,
  },
  price: { fontWeight: '900', fontSize: 11, lineHeight: 14 },
});
