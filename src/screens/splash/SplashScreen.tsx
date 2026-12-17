import React, { FC, useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { splashStrings } from './splashStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_DURATION_MS = 1200;

export const SplashScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Home'), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.primary }]}>
      <StatusBar barStyle="light-content" />
      <AppText variant="hero" color={theme.colors.textOnPrimary}>
        {splashStrings.title}
      </AppText>
      <AppText variant="h2" color={theme.colors.secondarySoft}>
        {splashStrings.subtitle}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
