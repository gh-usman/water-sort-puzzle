import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import {
  AppText,
  Coin,
  CoinBadge,
  ConfirmPopup,
  Icon,
  RoundButton,
  ScreenContainer,
  Toast,
} from '../../components';
import {
  bonusNumber,
  hiddenCounts,
  isBonusLevel,
  moveCount,
  nextLevelId,
} from '../../game';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { AdPlacement, adService } from '../../services';
import { feedback } from '../../services/feedback';
import {
  ActionResult,
  EXTRA_TUBE_COST,
  HINT_COST,
  useGameStore,
  useProgressStore,
} from '../../store';
import { shade } from '../../util/helper';
import { bottleForLevel } from '../../util/bottle';
import { Confetti } from './components/Confetti';
import { GameBoard } from './components/GameBoard';
import { LevelCompleteCard } from './components/LevelCompleteCard';
import { gameStrings } from './gameStrings';

type AdOffer = keyof typeof gameStrings.adOffers;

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

const AdBadge: FC = () => <Icon name="ad" size={14} color="#FFFFFF" />;

export const GameScreen: FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { colors } = theme;
  const { level, session, status, extraTubeUsed, hint, win } = useGameStore();
  const {
    loadLevel,
    commitMove,
    undoMove,
    refillUndos,
    doubleWinCoins,
    restartLevel,
    addExtraTube,
    requestHint,
  } = useGameStore.getState();
  const [showWin, setShowWin] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const coins = useProgressStore(s => s.coins);
  const doneLevels = useProgressStore(s => s.stars);
  const [offer, setOffer] = useState<AdOffer | null>(null);
  const [adLoading, setAdLoading] = useState(false);
  /** Changes when the player backs out, so an ad still loading is not shown. */
  const adRequest = useRef(0);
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
    adService.load('doubleCoins');
    const timer = setTimeout(() => {
      feedback.win();
      setShowWin(true);
    }, WIN_CARD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status]);

  // Say once what is special here; not when a half-played one is opened again.
  useEffect(() => {
    const fresh = useGameStore.getState().session?.history.length === 0;
    if (isBonusLevel(route.params.levelId) && fresh) {
      setToast(gameStrings.bonusIntro);
    }
  }, [route.params.levelId]);

  const hidden = useMemo(
    () =>
      session && level?.config.mystery ? hiddenCounts(session) : undefined,
    [session, level],
  );

  // Leaving the screen or the level drops an ad that is still loading.
  useEffect(
    () => () => {
      adRequest.current += 1;
      setAdLoading(false);
      setOffer(null);
    },
    [route.params.levelId],
  );

  if (!level || !session || level.id !== route.params.levelId) {
    return <ScreenContainer />;
  }

  const moves = moveCount(session);
  const locked = status === 'won';
  const bonus = isBonusLevel(level.id);
  const title = bonus
    ? `${gameStrings.bonus} ${bonusNumber(level.id)}`
    : `${gameStrings.level} ${level.id}`;
  const nextLevel = nextLevelId(level.id, doneLevels);
  const goToLevel = (id: number) => navigation.setParams({ levelId: id });

  const explain = (result: ActionResult, okMessage?: string) => {
    const messages: Record<ActionResult, string | undefined> = {
      ok: okMessage,
      'no-coins': undefined, // the ad offer popup answers this one
      'no-way-forward': gameStrings.noWayForward,
      'not-needed': gameStrings.hintNotNeeded,
      'already-shown': gameStrings.hintAlreadyShown,
    };
    if (result !== 'ok' && result !== 'already-shown') {
      feedback.invalid();
    }
    setToast(messages[result] ?? null);
  };

  const openOffer = (kind: AdOffer) => {
    adService.load(kind);
    setOffer(kind);
  };

  const cancelAd = () => {
    adRequest.current += 1;
    setAdLoading(false);
    setOffer(null);
  };

  /** Loads and shows an ad. Resolves to true only when the reward was earned. */
  const watchAd = async (placement: AdPlacement): Promise<boolean> => {
    adRequest.current += 1;
    const request = adRequest.current;
    setAdLoading(true);
    const ready = await adService.load(placement);
    if (request !== adRequest.current) {
      return false;
    }
    setAdLoading(false);
    setOffer(null);
    const result = ready ? await adService.show(placement) : 'unavailable';
    if (result !== 'earned') {
      setToast(
        result === 'unavailable'
          ? gameStrings.adUnavailable
          : gameStrings.adNotFinished,
      );
    }
    return result === 'earned';
  };

  const acceptOffer = async () => {
    if (!offer || !(await watchAd(offer))) {
      return;
    }
    if (offer === 'undo') {
      refillUndos();
      setToast(gameStrings.undosAdded);
    } else if (offer === 'hint') {
      explain(requestHint('ad'));
    } else {
      explain(addExtraTube('ad'), gameStrings.tubeAdded);
    }
  };

  const handleDouble = async () => {
    if (await watchAd('doubleCoins')) {
      doubleWinCoins();
    }
  };

  const handleUndo = () => {
    if (session.undosLeft > 0) {
      undoMove();
    } else {
      openOffer('undo');
    }
  };

  const handleHint = () => {
    const result = requestHint();
    if (result === 'no-coins') {
      openOffer('hint');
    } else {
      explain(result);
    }
  };

  const handleTube = () => {
    const result = addExtraTube();
    if (result === 'no-coins') {
      openOffer('tube');
    } else {
      explain(result, gameStrings.tubeAdded);
    }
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
                {
                  backgroundColor: bonus ? colors.coin : colors.primary,
                  borderColor: shade(
                    bonus ? colors.coin : colors.primary,
                    -0.28,
                  ),
                },
                theme.shadow(2),
              ]}
            >
              <AppText variant="h2" color="#FFFFFF" style={styles.levelText}>
                {title}
              </AppText>
            </View>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.meta}
            >
              {`${moves} ${gameStrings.moves.toLowerCase()}  ·  ${
                level.config.colors
              } ${gameStrings.colors}`}
            </AppText>
          </View>
          <CoinBadge />
        </View>

        <View style={styles.boardArea}>
          <GameBoard
            board={session.board}
            shape={bottleForLevel(level.id)}
            hiddenCounts={hidden}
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
            badge={session.undosLeft > 0 ? session.undosLeft : <AdBadge />}
            onPress={whenIdle(handleUndo)}
            disabled={moves === 0 || locked}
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
            badge={
              coins < HINT_COST ? <AdBadge /> : <PriceBadge price={HINT_COST} />
            }
            onPress={whenIdle(handleHint)}
            disabled={locked}
          />
          <RoundButton
            icon="plus"
            size={60}
            color="secondary"
            label={gameStrings.extraTube}
            badge={
              extraTubeUsed ? undefined : coins < EXTRA_TUBE_COST ? (
                <AdBadge />
              ) : (
                <PriceBadge price={EXTRA_TUBE_COST} />
              )
            }
            onPress={whenIdle(handleTube)}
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
      <ConfirmPopup
        visible={offer !== null}
        icon="ad"
        tone="success"
        title={offer ? gameStrings.adOffers[offer].title : ''}
        body={offer ? gameStrings.adOffers[offer].body : ''}
        cancelLabel={gameStrings.noThanks}
        confirmLabel={adLoading ? gameStrings.adLoading : gameStrings.watchAd}
        confirmDisabled={adLoading}
        onCancel={cancelAd}
        onConfirm={acceptOffer}
      />
      {status === 'won' && <Confetti seed={level.id} />}
      {showWin && win && (
        <LevelCompleteCard
          levelId={level.id}
          title={title}
          nextIsBonus={isBonusLevel(nextLevel)}
          moves={win.moves}
          stars={win.stars}
          coins={win.coins}
          doubled={win.doubled}
          adLoading={adLoading}
          onDouble={handleDouble}
          onNext={() => goToLevel(nextLevel)}
          onReplay={() => {
            cancelAd();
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
    borderBottomWidth: 5,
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
