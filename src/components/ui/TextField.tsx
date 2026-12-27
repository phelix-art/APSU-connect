import { useState, type Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { colors } from '@/theme';

type Props = Omit<TextInputProps, 'ref'> & {
  label: string;
  error?: string;
  /** Hides the text and adds a Show button. */
  password?: boolean;
  ref?: Ref<TextInputInstance>;
};

export function TextField({ label, error, password = false, style, onFocus, onBlur, ref, ...input }: Props) {
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, isFocused && styles.boxFocused, !!error && styles.boxError]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={password && !isVisible}
          autoCapitalize={password ? 'none' : undefined}
          autoCorrect={password ? false : undefined}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, input.multiline && styles.multiline, style]}
          {...input}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
            hitSlop={12}
            onPress={() => setIsVisible(!isVisible)}>
            <Text style={styles.toggle}>{isVisible ? 'Hide' : 'Show'}</Text>
          </Pressable>
        )}
      </View>
      {!!error && <ErrorMessage>{error}</ErrorMessage>}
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingRight: 16,
  },
  boxFocused: { borderColor: colors.green },
  boxError: { borderColor: colors.error },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    paddingLeft: 14,
    color: colors.text,
    fontSize: 15,
    // The box shows focus instead of the browser's own outline.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  multiline: { minHeight: 110, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  toggle: { color: colors.textMuted, fontSize: 13 },
});
