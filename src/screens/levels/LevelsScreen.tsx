import React, { FC, memo, useCallback, useEffect, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AppText,
  CoinBadge,
  Icon,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import {
  BONUS_EVERY,
  bonusAfter,
  bonusUnlockedBy,
  colorsForLevel,
  isBonusLevel,
} from '../../game';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { feedback } from '../../services/feedback';
import { useProgressStore } from '../../store';
import { shade } from '../../util/helper';
import { levelsStrings } from './levelsStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Levels'>;

const COLUMNS = 4;
/** Show this many locked levels past the unlocked one, so there is something to chase. */
const LOOK_AHEAD = 21;
/** Seven levels and their bonus level fill exactly two rows. */
const BLOCK_CELLS = BONUS_EVERY + 1;

/** Fixed row height so the list can jump straight to the current level. */
const rowHeight = (cellSize: number) => cellSize * 0.8 + 42;

type LevelState = 'done' | 'current' | 'locked';

const levelState = (
  levelId: number,
  unlockedLevel: number,
  stars: number,
): LevelState => {
  if (isBonusLevel(levelId)) {
    if (unlockedLevel <= bonusUnlockedBy(levelId)) {
      return 'locked';
    }
    return stars > 0 ? 'done' : 'current';
  }
  if (levelId === unlockedLevel) {
    return 'current';
  }
  return levelId < unlockedLevel ? 'done' : 'locked';
};

type LevelCellProps = {
  levelId: number;
  state: LevelState;
  stars: number;
  size: number;
  onOpen: (levelId: number) => void;
};

const LevelCellBase: FC<LevelCellProps> = ({
  levelId,
  state,
  stars,
  size,
  onOpen,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (state === 'current') {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 600 }),
          withTiming(1, { duration: 600 }),
        ),
        -1,
      );
    }
  }, [state, pulse]);
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const bonus = isBonusLevel(levelId);
  const face =
    state === 'locked'
      ? colors.border
      : bonus
      ? colors.coin
      : state === 'current'
      ? colors.secondary
      : colors.primary;
  const edge = 5;

  return (
    <Pressable
      disabled={state === 'locked'}
      onPress={() => {
        feedback.click();
        onOpen(levelId);
      }}
      style={[styles.cell, { width: size, height: rowHeight(size) }]}
      accessibilityLabel={
        bonus
          ? `${levelsStrings.bonusAfter} ${bonusUnlockedBy(levelId)}`
          : `${levelsStrings.level} ${levelId}`
      }
    >
      <Animated.View style={pulseStyle}>
        <View
          style={[
            styles.bubbleEdge,
            {
              width: size * 0.8,
              height: size * 0.8 + edge,
              backgroundColor: shade(face, -0.25),
            },
            state !== 'locked' && theme.shadow(2),
          ]}
        >
          <View
            style={[
              styles.bubble,
              {
                height: size * 0.8,
                backgroundColor: face,
                borderColor: shade(face, 0.3),
              },
            ]}
          >
            {bonus ? (
              <Icon
                name="gift"
                size={32}
                color={state === 'locked' ? colors.textMuted : '#FFFFFF'}
              />
            ) : state === 'locked' ? (
              <Icon name="lock" size={22} color={colors.textMuted} />
            ) : (
              <AppText variant="h2" color="#FFFFFF">
                {levelId}
              </AppText>
            )}
          </View>
        </View>
      </Animated.View>
      <View style={styles.stars}>
        {[1, 2, 3].map(n => (
          <Icon
            key={n}
            name="star"
            size={14}
            color={n <= stars ? colors.star : colors.border}
          />
        ))}
      </View>
    </Pressable>
  );
};

const LevelCell = memo(LevelCellBase);

export const LevelsScreen: FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const theme = useTheme();
  const unlockedLevel = useProgressStore(s => s.unlockedLevel);
  const starsByLevel = useProgressStore(s => s.stars);
  const cellSize = (width - theme.spacing.lg * 2) / COLUMNS;

  const total =
    Math.ceil((unlockedLevel + LOOK_AHEAD) / BONUS_EVERY) * BONUS_EVERY;
  const levels = useMemo(
    () =>
      Array.from({ length: total }, (_, i) => i + 1).flatMap(id => {
        const bonus = bonusAfter(id);
        return bonus === null ? [id] : [id, bonus];
      }),
    [total],
  );

  const openLevel = useCallback(
    (levelId: number) => navigation.navigate('Game', { levelId }),
    [navigation],
  );

  const renderLevel = useCallback(
    ({ item }: { item: number }) => (
      <LevelCell
        levelId={item}
        state={levelState(item, unlockedLevel, starsByLevel[item] ?? 0)}
        stars={starsByLevel[item] ?? 0}
        size={cellSize}
        onOpen={openLevel}
      />
    ),
    [unlockedLevel, starsByLevel, cellSize, openLevel],
  );

  const totalStars = Object.values(starsByLevel).reduce((a, b) => a + b, 0);
  const block = Math.floor((unlockedLevel - 1) / BONUS_EVERY);
  const cell = block * BLOCK_CELLS + ((unlockedLevel - 1) % BONUS_EVERY);
  const firstRow = Math.max(0, Math.floor(cell / COLUMNS) - 2);

  return (
    <ScreenContainer>
      <ScreenHeader
        title={levelsStrings.title}
        onBack={() => navigation.goBack()}
        right={<CoinBadge />}
      />
      <View
        style={[
          styles.summary,
          { backgroundColor: theme.colors.surface },
          theme.shadow(1),
        ]}
      >
        <Icon name="star" size={20} color={theme.colors.star} />
        <AppText variant="bodyBold">{`${totalStars} ${levelsStrings.stars}`}</AppText>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {`·  ${colorsForLevel(unlockedLevel)} ${levelsStrings.colorsNow}`}
        </AppText>
      </View>
      <FlatList
        data={levels}
        keyExtractor={String}
        numColumns={COLUMNS}
        renderItem={renderLevel}
        // With numColumns, FlatList counts rows here, not levels.
        initialScrollIndex={firstRow}
        getItemLayout={(_, index) => ({
          length: rowHeight(cellSize),
          offset: rowHeight(cellSize) * index,
          index,
        })}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  cell: { alignItems: 'center', paddingTop: 8 },
  bubbleEdge: { borderRadius: 20 },
  bubble: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 2,
  },
  stars: { flexDirection: 'row', gap: 2, marginTop: 4, height: 16 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    marginVertical: 12,
  },
  list: { paddingBottom: 40 },
});
