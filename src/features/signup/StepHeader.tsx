import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

const TOTAL_STEPS = 3;

export function StepHeader({ step }: { step: number }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{`Step ${step} of ${TOTAL_STEPS}`}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${(step / TOTAL_STEPS) * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10, paddingBottom: 28 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.tint },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.green },
});
