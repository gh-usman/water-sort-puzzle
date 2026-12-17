import React, { FC } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer } from '../../components';
import { RootStackParamList } from '../../navigation/types';
import { themesStrings } from './themesStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Themes'>;

// Placeholder: is screen ka asal UI apne step mein banega.
export const ThemesScreen: FC<Props> = () => (
  <ScreenContainer>
    <AppText variant="h1">{themesStrings.title}</AppText>
  </ScreenContainer>
);
