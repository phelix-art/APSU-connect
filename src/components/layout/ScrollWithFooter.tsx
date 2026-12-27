import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = PropsWithChildren<{
  footer?: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
}>;

/**
 * Scrolling content above buttons that stay at the bottom. While someone types, the
 * buttons sit on the keyboard and the field they are typing in stays in view.
 */
export function ScrollWithFooter({ children, footer, contentContainerStyle }: Props) {
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  // The keyboard covers the phone's own bottom bar, so the footer drops by that much.
  const footerOnKeyboard = Math.max(footerHeight - insets.bottom, 0);

  return (
    <>
      <KeyboardAwareScrollView
        bottomOffset={footerOnKeyboard + 24}
        keyboardShouldPersistTaps="handled"
        style={styles.fill}
        contentContainerStyle={contentContainerStyle}>
        {children}
      </KeyboardAwareScrollView>
      {footer && (
        <KeyboardStickyView
          offset={{ opened: insets.bottom }}
          onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
          {footer}
        </KeyboardStickyView>
      )}
    </>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
