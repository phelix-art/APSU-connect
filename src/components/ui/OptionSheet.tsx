import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { colors, headingFont, screenPadding } from '@/theme';

export type Option = { id: string; name: string };

type Props = {
  title: string;
  options: Option[];
  value: string;
  isOpen: boolean;
  onClose: () => void;
  onChange: (id: string) => void;
};

/** A list that slides up from the bottom to pick one option. */
export function OptionSheet({ title, options, value, isOpen, onClose, onChange }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <FlatList
          data={options}
          keyExtractor={(option) => option.id}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: item.id === value }}
              onPress={() => {
                onChange(item.id);
                onClose();
              }}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
              <Text style={styles.name}>{item.name}</Text>
              {item.id === value && <Icon name="check" color={colors.green} />}
            </Pressable>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: {
    marginTop: 'auto',
    maxHeight: '70%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
  },
  title: {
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
  pressed: { backgroundColor: colors.tint },
  name: { flex: 1, color: colors.text, fontSize: 15 },
});
