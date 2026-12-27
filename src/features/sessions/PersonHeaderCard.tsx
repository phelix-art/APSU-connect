import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import { colors } from '@/theme';

type Props = { id: string; name: string; photo: string | null; detail: string };

/** Who a booking or a review is about, at the top of the form. */
export function PersonHeaderCard({ id, name, photo, detail }: Props) {
  return (
    <Card style={styles.card}>
      <MemberAvatar id={id} name={name} photo={photo} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 13 },
});
