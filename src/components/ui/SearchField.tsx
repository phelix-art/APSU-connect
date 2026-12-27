import { StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme';

type Props = { placeholder: string; value: string; onChangeText: (text: string) => void };

export function SearchField({ placeholder, value, onChangeText }: Props) {
  return (
    <View style={styles.box}>
      <Icon name="search" color={colors.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    backgroundColor: colors.background,
  },
  input: { flex: 1, minWidth: 0, minHeight: 50, color: colors.text, fontSize: 15, outlineStyle: 'solid', outlineWidth: 0 },
});
