import React, { FC } from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import { colors } from '$/styles/themes/colors';
import { getWidth } from '$/components/helper';

interface BiswoTextProps extends TextProps {
  variant?: 'heading' | 'body' | 'caption';
  color?: keyof typeof colors;
}

const BiswoText: FC<BiswoTextProps> = ({
  variant = 'body',
  color = 'textPrimary',
  style,
  ...props
}) => {
  return (
    <Text style={[styles[variant], { color: colors[color] }, style]} {...props} />
  );
};

const styles = StyleSheet.create<
  Record<'heading' | 'body' | 'caption', TextStyle>
>({
  heading: {
    fontSize: getWidth(22),
    fontWeight: '700',
  },
  body: {
    fontSize: getWidth(15),
    fontWeight: '400',
  },
  caption: {
    fontSize: getWidth(12),
    fontWeight: '500',
    color: '#666',
  },
});

export default BiswoText;
