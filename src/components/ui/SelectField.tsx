import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Icon } from '@/components/ui/Icon';
import { OptionSheet, type Option } from '@/components/ui/OptionSheet';
import { colors } from '@/theme';

type Props = {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  error?: string;
  disabled?: boolean;
};

export function SelectField({ label, placeholder, options, value, onChange, error, disabled }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find((option) => option.id === value);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.name ?? placeholder}`}
        accessibilityState={{ disabled, expanded: isOpen }}
        disabled={disabled}
        onPress={() => setIsOpen(true)}
        style={[styles.box, !!error && styles.boxError]}>
        <Text style={[styles.value, !selected && styles.placeholder]}>
          {selected?.name ?? placeholder}
        </Text>
        <Icon name="chevronDown" color={colors.text} />
      </Pressable>
      {!!error && <ErrorMessage>{error}</ErrorMessage>}

      <OptionSheet
        title={label}
        options={options}
        value={value}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onChange={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 16,
  },
  boxError: { borderColor: colors.error },
  value: { flex: 1, color: colors.text, fontSize: 15 },
  placeholder: { color: colors.placeholder },
});
