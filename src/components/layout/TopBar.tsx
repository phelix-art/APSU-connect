import { useRouter } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LightStatusBar } from '@/components/layout/LightStatusBar';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme';

/** The green bar with a back arrow. It shows a title, or anything you put inside it. */
export function TopBar({ title, children }: PropsWithChildren<{ title?: string }>) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 12 }]}>
      <LightStatusBar />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={12}
        // Opened straight from a link, there is nothing to go back to.
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}>
        <Icon name="back" size={22} color={colors.onGreen} />
      </Pressable>
      {title && (
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.green,
  },
  title: { flex: 1, color: colors.onGreen, fontSize: 18, fontWeight: '600' },
});
