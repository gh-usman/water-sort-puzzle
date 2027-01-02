import React, { FC, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { AppText, MiniTube } from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { liquidColors } from '../../util/theme';
import { splashStrings } from './splashStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_DURATION_MS = 1500;
/** Same colour as the native launch screen, so the two blend. */
const SPLASH_COLOR = '#2A0E5C';
const [RED, , YELLOW, GREEN] = liquidColors;
const TUBES = [RED, YELLOW, GREEN].map(color => [color, color, color, color]);

export const SplashScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();

  useEffect(() => {
    const timer = setTimeout(
      () => navigation.replace('Home'),
      SPLASH_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: SPLASH_COLOR }]}>
      <View style={styles.tubes}>
        {TUBES.map((c, i) => (
          <Animated.View key={i} entering={ZoomIn.delay(i * 120).springify()}>
            <MiniTube colors={c} width={44} height={140} />
          </Animated.View>
        ))}
      </View>
      <Animated.View
        entering={FadeInUp.delay(350).duration(400)}
        style={styles.title}
      >
        <AppText variant="hero" color={theme.colors.star}>
          {splashStrings.title}
        </AppText>
        <AppText variant="h2" color="#FFFFFF" style={styles.sub}>
          {splashStrings.subtitle}
        </AppText>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tubes: { flexDirection: 'row', gap: 16, marginBottom: 26 },
  title: { alignItems: 'center' },
  sub: { letterSpacing: 6, marginTop: 2 },
});
