import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { IconButton } from '@/components/ui/IconButton';
import { QueryState } from '@/components/ui/QueryState';
import { useEventChange, useEvents } from '@/features/events/queries';
import { errorMessage } from '@/services/errors';
import { deleteEvent, type EventCard } from '@/services/eventService';
import { colors, headingFont } from '@/theme';
import { confirm } from '@/utils/confirm';
import { ghanaShortDate } from '@/utils/dates';

export default function ManageEventsScreen() {
  const router = useRouter();
  const events = useEvents('upcoming');

  return (
    <View style={styles.screen}>
      <TopBar>
        <View style={styles.header}>
          <Text style={styles.headerNote}>Only the admin posts events</Text>
          <Text accessibilityRole="header" style={styles.headerTitle}>
            Events
          </Text>
        </View>
        <IconButton
          onGreen
          icon="add"
          label="New event"
          onPress={() => router.push('/admin/events/new')}
        />
      </TopBar>
      <FlatList
        data={events.data ?? []}
        keyExtractor={(event) => event.id}
        contentContainerStyle={styles.content}
        refreshing={events.isRefetching}
        onRefresh={events.refetch}
        renderItem={({ item }) => <ManagedEvent event={item} />}
        ListEmptyComponent={
          <QueryState query={events} empty="No events planned. Tap + to post the first one." />
        }
      />
    </View>
  );
}

function ManagedEvent({ event }: { event: EventCard }) {
  const router = useRouter();
  const remove = useEventChange(deleteEvent);

  return (
    <Card style={styles.card}>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/events/${event.id}`)}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.detail}>
          {ghanaShortDate(event.starts_at)} · {event.going_count} going
        </Text>
      </Pressable>
      <View style={styles.buttons}>
        <Button
          compact
          title="Edit"
          variant="outline"
          style={styles.button}
          onPress={() => router.push(`/admin/events/${event.id}`)}
        />
        <Button
          compact
          title="Delete"
          variant="danger"
          style={styles.button}
          loading={remove.isPending}
          onPress={() =>
            confirm(
              'Delete this event?',
              `${event.title} will be removed for everyone. This cannot be undone.`,
              'Delete',
              () => remove.mutate(event),
            )
          }
        />
      </View>
      {remove.error && <ErrorMessage>{errorMessage(remove.error)}</ErrorMessage>}
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { flex: 1 },
  headerNote: { color: colors.onGreenMuted, fontSize: 13 },
  headerTitle: { color: colors.onGreen, fontFamily: headingFont, fontSize: 24 },
  content: { gap: 12, padding: 20 },
  card: { gap: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { marginTop: 3, color: colors.textMuted, fontSize: 13 },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1 },
});
