import React, { FC } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer } from '../../components';
import { RootStackParamList } from '../../navigation/types';
import { levelsStrings } from './levelsStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Levels'>;

// Placeholder: is screen ka asal UI apne step mein banega.
export const LevelsScreen: FC<Props> = () => (
  <ScreenContainer>
    <AppText variant="h1">{levelsStrings.title}</AppText>
  </ScreenContainer>
);
