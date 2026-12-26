import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Icon } from '@/components/ui/Icon';
import { colors, headingFont, screenPadding } from '@/theme';

type Option = { id: string; name: string };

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
  const insets = useSafeAreaInsets();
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
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}>
        <Pressable
          accessibilityLabel="Close"
          style={styles.backdrop}
          onPress={() => setIsOpen(false)}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={styles.sheetTitle}>{label}</Text>
          <FlatList
            data={options}
            keyExtractor={(option) => option.id}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: item.id === value }}
                onPress={() => {
                  onChange(item.id);
                  setIsOpen(false);
                }}
                style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}>
                <Text style={styles.value}>{item.name}</Text>
                {item.id === value && <Icon name="check" color={colors.green} />}
              </Pressable>
            )}
          />
        </View>
      </Modal>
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
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: {
    marginTop: 'auto',
    maxHeight: '70%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
  },
  sheetTitle: {
    color: colors.heading,
    fontFamily: headingFont,
    fontSize: 20,
    paddingHorizontal: screenPadding,
    paddingBottom: 8,
  },
  option: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenPadding,
  },
  optionPressed: { backgroundColor: colors.tint },
});
