import React, { FC } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Canvas,
  LinearGradient,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  AppText,
  Icon,
  MiniTube,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { hapticService } from '../../services';
import { feedback } from '../../services/feedback';
import { useSettingsStore } from '../../store';
import {
  liquidColors,
  palettes,
  themeLabels,
  ThemeName,
  themeNames,
} from '../../util/theme';
import { themesStrings } from './themesStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Themes'>;

const PREVIEW_TUBES = [
  [liquidColors[0], liquidColors[5], liquidColors[2]],
  [liquidColors[3], liquidColors[3], liquidColors[7], liquidColors[1]],
  [liquidColors[8], liquidColors[4]],
];

const ThemeCard: FC<{
  name: ThemeName;
  active: boolean;
  onPick: () => void;
  index: number;
}> = ({ name, active, onPick, index }) => {
  const theme = useTheme();
  const p = palettes[name];
  const cardW = 150;
  const cardH = 120;
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 70).duration(350)}
      style={styles.cardWrap}
    >
      <Pressable
        onPress={onPick}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: active ? theme.colors.primary : theme.colors.surface,
          },
          theme.shadow(active ? 3 : 1),
        ]}
      >
        <View style={styles.preview}>
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <RoundedRect x={0} y={0} width={cardW} height={cardH} r={16}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, cardH)}
                colors={p.backgroundGradient}
              />
            </RoundedRect>
          </Canvas>
          <View style={styles.previewTubes}>
            {PREVIEW_TUBES.map((c, i) => (
              <MiniTube
                key={i}
                colors={c}
                width={22}
                height={74}
                glass={p.tubeGlass}
                border={p.tubeBorder}
              />
            ))}
          </View>
          <View style={[styles.dot, { backgroundColor: p.primary }]} />
          <View
            style={[styles.dot, styles.dot2, { backgroundColor: p.secondary }]}
          />
        </View>
        <View style={styles.cardFooter}>
          <AppText variant="bodyBold">{themeLabels[name]}</AppText>
          {active ? (
            <View
              style={[styles.check, { backgroundColor: theme.colors.primary }]}
            >
              <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
};

export const ThemesScreen: FC<Props> = ({ navigation }) => {
  const themeName = useSettingsStore(s => s.themeName);
  const setTheme = useSettingsStore(s => s.setTheme);

  const pick = (name: ThemeName) => {
    if (name === themeName) {
      return;
    }
    feedback.click();
    hapticService.trigger('impactMedium');
    setTheme(name);
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={themesStrings.title}
        onBack={() => navigation.goBack()}
      />
      <AppText variant="body" style={styles.subtitle}>
        {themesStrings.subtitle}
      </AppText>
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {themeNames.map((name, i) => (
          <ThemeCard
            key={name}
            name={name}
            index={i}
            active={name === themeName}
            onPick={() => pick(name)}
          />
        ))}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
    opacity: 0.7,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    paddingBottom: 40,
  },
  cardWrap: {},
  card: { width: 162, padding: 6, borderRadius: 22, borderWidth: 3 },
  preview: {
    width: 150,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  previewTubes: { flexDirection: 'row', gap: 10, paddingBottom: 12 },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dot2: { right: 30 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
