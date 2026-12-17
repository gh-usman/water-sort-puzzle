import React, { FC } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer } from '../../components';
import { RootStackParamList } from '../../navigation/types';
import { gameStrings } from './gameStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

// Placeholder: is screen ka asal UI apne step mein banega.
export const GameScreen: FC<Props> = () => (
  <ScreenContainer>
    <AppText variant="h1">{gameStrings.title}</AppText>
  </ScreenContainer>
);
