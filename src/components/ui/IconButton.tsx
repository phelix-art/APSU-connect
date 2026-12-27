import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors } from '@/theme';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** White, for green backgrounds. */
  onGreen?: boolean;
  loading?: boolean;
  disabled?: boolean;
};

export function IconButton({ icon, label, onPress, onGreen, loading, disabled }: Props) {
  const color = onGreen ? colors.green : colors.onGreen;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        onGreen && styles.onGreen,
        (pressed || disabled) && styles.faded,
      ]}>
      {loading ? <ActivityIndicator color={color} /> : <Icon name={icon} color={color} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
  },
  onGreen: { backgroundColor: colors.onGreen },
  faded: { opacity: 0.6 },
});
