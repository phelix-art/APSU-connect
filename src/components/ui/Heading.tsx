import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, headingFont } from '@/theme';

export function Heading({ style, ...props }: TextProps) {
  return <Text accessibilityRole="header" style={[styles.heading, style]} {...props} />;
}

const styles = StyleSheet.create({
  heading: { color: colors.heading, fontFamily: headingFont, fontSize: 28, lineHeight: 34 },
});
