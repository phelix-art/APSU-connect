import { StyleSheet, View, type ViewProps } from 'react-native';

import { cardShadow, colors } from '@/theme';

export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    backgroundColor: colors.background,
    boxShadow: cardShadow,
  },
});
