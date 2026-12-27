import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { QueryState } from '@/components/ui/QueryState';
import { Segments } from '@/components/ui/Segments';
import { EventRow, RsvpButton } from '@/features/events/EventRow';
import { useEvents } from '@/features/events/queries';
import { useMyProfile } from '@/features/members/queries';
import type { EventList } from '@/services/eventService';
import { colors } from '@/theme';

export default function EventsScreen() {
  const router = useRouter();
  const [list, setList] = useState<EventList>('upcoming');
  const events = useEvents(list);
  const profile = useMyProfile();

  return (
    <View style={styles.screen}>
      <TopBar title="Events" />
      <FlatList
        data={events.data ?? []}
        keyExtractor={(event) => event.id}
        contentContainerStyle={styles.content}
        refreshing={events.isRefetching}
        onRefresh={events.refetch}
        ListHeaderComponent={
          <View style={styles.header}>
            {profile.data?.role === 'admin' && (
              <Button
                title="Manage events"
                variant="outline"
                onPress={() => router.push('/admin/events')}
              />
            )}
            <Segments
              value={list}
              onChange={setList}
              options={[
                { value: 'upcoming', label: 'Upcoming' },
                { value: 'past', label: 'Past' },
              ]}
            />
          </View>
        }
        renderItem={({ item }) => (
          <EventRow
            event={item}
            action={list === 'upcoming' ? <RsvpButton event={item} /> : undefined}
          />
        )}
        ListEmptyComponent={
          <QueryState
            query={events}
            empty={list === 'upcoming' ? 'No events planned yet.' : 'No past events.'}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, padding: 20 },
  header: { gap: 14, paddingBottom: 4 },
});
