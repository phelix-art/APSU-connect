import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { errorMessage } from '@/services/errors';
import { colors } from '@/theme';

type Props = {
  query: { isPending: boolean; error: unknown; refetch: () => unknown };
  /** Shown once loading has finished without an error, for example when a list is empty. */
  empty?: string;
};

export function QueryState({ query, empty }: Props) {
  if (query.isPending) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={colors.green} accessibilityLabel="Loading" />
      </View>
    );
  }
  if (query.error) {
    return (
      <View style={styles.box}>
        <Text style={styles.text}>{errorMessage(query.error)}</Text>
        <Button compact variant="outline" title="Try again" onPress={() => query.refetch()} />
      </View>
    );
  }
  if (!empty) return null;
  return (
    <View style={styles.box}>
      <Text style={styles.text}>{empty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingVertical: 40 },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center' },
});
