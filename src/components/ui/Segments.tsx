import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** The green switch between two or three lists. */
export function Segments<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.segments}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.selected]}>
            <Text numberOfLines={1} style={[styles.text, selected && styles.selectedText]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', padding: 4, borderRadius: 24, backgroundColor: colors.tint },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: 20,
  },
  selected: { backgroundColor: colors.green },
  text: { color: colors.heading, fontSize: 13 },
  selectedText: { color: colors.onGreen, fontWeight: '600' },
});
