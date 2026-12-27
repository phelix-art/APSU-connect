import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { useRsvp } from '@/features/events/queries';
import type { EventCard } from '@/services/eventService';
import { colors, headingFont } from '@/theme';
import { ghanaTime, MONTHS } from '@/utils/dates';

type Props = { event: EventCard; action?: ReactNode };

export function EventRow({ event, action }: Props) {
  const router = useRouter();
  const date = new Date(event.starts_at);

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push(`/events/${event.id}`)}
        style={styles.main}>
        <View style={styles.date}>
          <Text style={styles.month}>{MONTHS[date.getUTCMonth()].slice(0, 3).toUpperCase()}</Text>
          <Text style={styles.day}>{date.getUTCDate()}</Text>
        </View>
        <View style={styles.text}>
          <Text numberOfLines={2} style={styles.title}>
            {event.title}
          </Text>
          <Text numberOfLines={1} style={styles.detail}>
            {ghanaTime(event.starts_at)} · {event.location}
          </Text>
          <View style={styles.going}>
            <Tag>{`${event.going_count} going`}</Tag>
          </View>
        </View>
      </Pressable>
      {action}
    </Card>
  );
}

export function RsvpButton({ event }: { event: EventCard }) {
  const rsvp = useRsvp(event);
  return (
    <Button
      compact
      title={event.am_going ? 'Going' : 'RSVP'}
      variant={event.am_going ? 'outline' : 'solid'}
      loading={rsvp.isPending}
      onPress={() => rsvp.mutate(!event.am_going)}
    />
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14 },
  date: {
    width: 56,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: colors.green,
  },
  month: { color: colors.onGreen, fontSize: 12, fontWeight: '600' },
  day: { color: colors.onGreen, fontFamily: headingFont, fontSize: 22 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 13 },
  going: { marginTop: 4 },
});
