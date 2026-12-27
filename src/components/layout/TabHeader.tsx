import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Heading } from '@/components/ui/Heading';
import { colors } from '@/theme';

type Props = { title: string; subtitle?: string; right?: ReactNode };

export function TabHeader({ title, subtitle, right }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
      <View style={styles.text}>
        <Heading>{title}</Heading>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 14 },
  text: { flex: 1 },
  subtitle: { color: colors.textMuted, fontSize: 13 },
});
