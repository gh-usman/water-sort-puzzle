import React, { FC, PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks';
import { GameBackground } from './GameBackground';

type ScreenContainerProps = PropsWithChildren<{ background?: boolean }>;

/** Safe-area screen with the animated game background behind it. */
export const ScreenContainer: FC<ScreenContainerProps> = ({
  children,
  background = true,
}) => {
  const theme = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      {background && <GameBackground />}
      <SafeAreaView style={styles.flex}>
        <View
          style={[
            styles.flex,
            {
              paddingHorizontal: theme.spacing.lg,
              paddingTop: theme.spacing.sm,
            },
          ]}
        >
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({ flex: { flex: 1 } });
