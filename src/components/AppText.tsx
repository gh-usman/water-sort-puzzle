import React, { FC } from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../hooks';
import { TypographyVariant } from '../util/theme';

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: string;
};

export const AppText: FC<AppTextProps> = ({
  variant = 'body',
  color,
  style,
  ...rest
}) => {
  const theme = useTheme();
  const base = theme.typography[variant] as TextStyle;
  return (
    <Text
      {...rest}
      style={[base, { color: color ?? theme.colors.textPrimary }, style]}
    />
  );
};
