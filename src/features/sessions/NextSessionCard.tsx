import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useMySessions } from '@/features/sessions/queries';
import { colors } from '@/theme';
import { ghanaShortDate, ghanaTime } from '@/utils/dates';

/** In a chat: the next session with this person, if there is one. */
export function NextSessionCard({ personId }: { personId: string }) {
  const router = useRouter();
  const sessions = useMySessions();
  const next = sessions.data?.find(
    (session) =>
      session.person_id === personId &&
      (session.status === 'requested' || session.status === 'confirmed'),
  );
  if (!next) return null;

  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push('/sessions')}
      style={styles.card}>
      <Text style={styles.title}>Mentoring session</Text>
      <Text style={styles.text}>
        {ghanaShortDate(next.scheduled_at)} · {ghanaTime(next.scheduled_at)} ·{' '}
        {next.status === 'confirmed' ? 'Confirmed' : 'Requested'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'flex-start',
    gap: 3,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.green,
    borderRadius: 16,
    backgroundColor: colors.tint,
  },
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  text: { color: colors.textMuted, fontSize: 13 },
});
