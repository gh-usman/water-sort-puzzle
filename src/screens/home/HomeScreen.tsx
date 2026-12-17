import React, { FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer } from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { liquidColors } from '../../util/theme';
import { homeStrings } from './homeStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// Temporary home: theme preview + navigation. Final design comes in the UI step.
export const HomeScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const { colors, spacing, radius } = theme;

  return (
    <ScreenContainer>
      <View style={styles.center}>
        <AppText variant="h1">{homeStrings.title}</AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
          {homeStrings.subtitle}
        </AppText>

        <View style={[styles.swatches, { marginVertical: spacing.xxl, gap: spacing.sm }]}>
          {liquidColors.map(c => (
            <View key={c} style={[styles.swatch, { backgroundColor: c, borderRadius: radius.sm }]} />
          ))}
        </View>

        <Pressable
          onPress={() => navigation.navigate('Levels')}
          style={({ pressed }) => [
            styles.button,
            theme.shadow(2),
            {
              backgroundColor: colors.primary,
              borderRadius: radius.pill,
              transform: [{ scale: pressed ? theme.motion.pressScale : 1 }],
            },
          ]}>
          <AppText variant="button" color={colors.textOnPrimary}>
            {homeStrings.play}
          </AppText>
        </Pressable>

        <View style={[styles.row, { gap: spacing.md, marginTop: spacing.lg }]}>
          <Pressable onPress={() => navigation.navigate('Themes')}>
            <AppText variant="bodyBold" color={colors.primary}>{homeStrings.themes}</AppText>
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Settings')}>
            <AppText variant="bodyBold" color={colors.primary}>{homeStrings.settings}</AppText>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 260 },
  swatch: { width: 32, height: 32 },
  button: { paddingHorizontal: 64, paddingVertical: 16 },
  row: { flexDirection: 'row' },
});
