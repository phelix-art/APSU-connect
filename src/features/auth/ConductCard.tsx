import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/ui/Card';
import { colors } from '@/theme';

const RULES = [
  'Be respectful to every member.',
  'Keep conversations and mentoring professional.',
  'Protect each other’s privacy.',
  'Report anything that feels wrong.',
];

export function ConductCard() {
  return (
    <Card>
      {RULES.map((rule) => (
        <Text key={rule} style={styles.rule}>
          {rule}
        </Text>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  rule: { color: colors.text, fontSize: 15, lineHeight: 26 },
});
