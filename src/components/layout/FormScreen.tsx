import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScrollWithFooter } from '@/components/layout/ScrollWithFooter';
import { TopBar } from '@/components/layout/TopBar';
import { colors } from '@/theme';

type Props = PropsWithChildren<{ title: string; footer?: ReactNode }>;

/** A green title bar, scrolling content, and buttons that stay at the bottom. */
export function FormScreen({ title, footer, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <TopBar title={title} />
      <ScrollWithFooter
        footer={
          footer && (
            <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>
          )
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: footer ? 24 : insets.bottom + 24 },
        ]}>
        {children}
      </ScrollWithFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: 18, padding: 20 },
  footer: {
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.background,
  },
});
