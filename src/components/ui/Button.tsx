import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, headingFont } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  /** The "OnGreen" variants are for green backgrounds. */
  variant?: 'solid' | 'outline' | 'danger' | 'solidOnGreen' | 'outlineOnGreen';
  /** A smaller button for cards and lists. */
  compact?: boolean;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variants = {
  solid: { background: colors.green, border: colors.green, text: colors.onGreen },
  outline: { background: colors.background, border: colors.green, text: colors.green },
  danger: { background: colors.background, border: colors.error, text: colors.error },
  solidOnGreen: { background: colors.background, border: colors.background, text: colors.heading },
  outlineOnGreen: { background: colors.green, border: colors.onGreen, text: colors.onGreen },
};

export function Button({
  title,
  onPress,
  variant = 'solid',
  compact = false,
  loading = false,
  disabled = false,
  style,
}: Props) {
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
        compact && styles.compact,
        { backgroundColor: look.background, borderColor: look.border },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <Text style={[styles.title, compact && styles.compactTitle, { color: look.text }]}>{title}</Text>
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
  compact: { minHeight: 40, borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 16, paddingVertical: 6 },
  title: { fontFamily: headingFont, fontSize: 16, textAlign: 'center' },
  compactTitle: { fontSize: 14 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
});
