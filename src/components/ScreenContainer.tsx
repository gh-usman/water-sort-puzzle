import React, { FC, PropsWithChildren } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks';

export const ScreenContainer: FC<PropsWithChildren> = ({ children }) => {
  const theme = useTheme();
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.flex, { padding: theme.spacing.lg }]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({ flex: { flex: 1 } });
