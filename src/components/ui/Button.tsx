import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, headingFont } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  /** The "OnGreen" variants are for green backgrounds. */
  variant?: 'solid' | 'outline' | 'solidOnGreen' | 'outlineOnGreen';
  loading?: boolean;
  disabled?: boolean;
};

const variants = {
  solid: { background: colors.green, border: colors.green, text: colors.onGreen },
  outline: { background: colors.background, border: colors.green, text: colors.green },
  solidOnGreen: { background: colors.background, border: colors.background, text: colors.heading },
  outlineOnGreen: { background: colors.green, border: colors.onGreen, text: colors.onGreen },
};

export function Button({ title, onPress, variant = 'solid', loading = false, disabled = false }: Props) {
  const look = variants[variant];
  const isOff = loading || disabled;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isOff, busy: loading }}
      disabled={isOff}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: look.background, borderColor: look.border },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <Text style={[styles.title, { color: look.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: { fontFamily: headingFont, fontSize: 16, textAlign: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
});
