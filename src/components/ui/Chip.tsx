import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, headingFont } from '@/theme';

type Props = { label: string; selected: boolean; onPress: () => void };

/** A rounded choice, used for filters and for picking skills. */
export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}>
      <Text numberOfLines={1} style={[styles.text, selected && styles.selectedText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 34,
    maxWidth: 220,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: colors.tint,
  },
  selected: { backgroundColor: colors.green },
  text: { color: colors.heading, fontFamily: headingFont, fontSize: 13 },
  selectedText: { color: colors.onGreen },
});
