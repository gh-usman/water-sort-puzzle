import React, { FC } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer } from '../../components';
import { RootStackParamList } from '../../navigation/types';
import { settingsStrings } from './settingsStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

// Placeholder: is screen ka asal UI apne step mein banega.
export const SettingsScreen: FC<Props> = () => (
  <ScreenContainer>
    <AppText variant="h1">{settingsStrings.title}</AppText>
  </ScreenContainer>
);
