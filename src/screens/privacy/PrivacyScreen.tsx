import React, { FC } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer, ScreenHeader } from '../../components';
import { useTheme } from '../../hooks';
import { RootStackParamList } from '../../navigation/types';
import { privacyStrings } from './privacyStrings';

type Props = NativeStackScreenProps<RootStackParamList, 'Privacy'>;

/** The whole policy as text, so it can be read offline. */
export const PrivacyScreen: FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <ScreenContainer>
      <ScreenHeader
        title={privacyStrings.title}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <AppText variant="caption" color={colors.textSecondary}>
          {privacyStrings.updated}
        </AppText>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {privacyStrings.sections.map(({ heading, body }) => (
            <View key={heading} style={styles.section}>
              <AppText variant="h3">{heading}</AppText>
              <AppText variant="body" color={colors.textSecondary}>
                {body}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { paddingTop: 12, paddingBottom: 32, gap: 12 },
  card: { borderRadius: 20, padding: 18, gap: 20 },
  section: { gap: 6 },
});
