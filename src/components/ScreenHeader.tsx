import React, { FC, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { RoundButton } from './RoundButton';

type ScreenHeaderProps = {
  title: string;
  onBack: () => void;
  right?: ReactNode;
};

export const ScreenHeader: FC<ScreenHeaderProps> = ({
  title,
  onBack,
  right,
}) => (
  <View style={styles.row}>
    <RoundButton
      icon="back"
      size={46}
      onPress={onBack}
      accessibilityLabel="Back"
    />
    <AppText variant="h1" style={styles.title}>
      {title}
    </AppText>
    <View style={styles.right}>{right}</View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  title: { flex: 1, textAlign: 'center' },
  right: { minWidth: 46, alignItems: 'flex-end' },
});
