import React, { FC } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../hooks';
import { RootStackParamList } from './types';
import { navigationStrings } from './navigationStrings';
import { SplashScreen } from '../screens/splash';
import { HomeScreen } from '../screens/home';
import { LevelsScreen } from '../screens/levels';
import { GameScreen } from '../screens/game';
import { SettingsScreen } from '../screens/settings';
import { ThemesScreen } from '../screens/themes';
import { PrivacyScreen } from '../screens/privacy';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const MainNav: FC = () => {
  const theme = useTheme();
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName={navigationStrings.SPLASH}
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          // Status bar follows the theme (iOS uses per-screen appearance).
          statusBarStyle: theme.isDark ? 'light' : 'dark',
        }}
      >
        <Stack.Screen
          name={navigationStrings.SPLASH}
          component={SplashScreen}
          options={{ statusBarStyle: 'light' }}
        />
        <Stack.Screen name={navigationStrings.HOME} component={HomeScreen} />
        <Stack.Screen
          name={navigationStrings.LEVELS}
          component={LevelsScreen}
        />
        <Stack.Screen name={navigationStrings.GAME} component={GameScreen} />
        <Stack.Screen
          name={navigationStrings.SETTINGS}
          component={SettingsScreen}
        />
        <Stack.Screen
          name={navigationStrings.THEMES}
          component={ThemesScreen}
        />
        <Stack.Screen
          name={navigationStrings.PRIVACY}
          component={PrivacyScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
