import { useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { TopBar } from '@/components/layout/TopBar';
import { QueryState } from '@/components/ui/QueryState';
import { useAttendees } from '@/features/events/queries';
import { PersonRow } from '@/features/members/PersonRow';
import { colors } from '@/theme';

export default function GoingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const attendees = useAttendees(id);

  return (
    <View style={styles.screen}>
      <TopBar title="Who is going" />
      <FlatList
        data={attendees.data ?? []}
        keyExtractor={(member) => member.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => <PersonRow member={item} />}
        ListEmptyComponent={
          <QueryState query={attendees} empty="Nobody has said yes yet. Be the first!" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, padding: 20 },
});
