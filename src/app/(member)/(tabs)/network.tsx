import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { TabHeader } from '@/components/layout/TabHeader';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { Segments } from '@/components/ui/Segments';
import { PersonRow } from '@/features/members/PersonRow';
import { useConnectionAction, useNetwork } from '@/features/members/queries';
import type { NetworkList } from '@/services/connectionService';
import { errorMessage } from '@/services/errors';
import type { MemberCard } from '@/services/memberService';
import { colors } from '@/theme';

const EMPTY: Record<NetworkList, string> = {
  connections: 'No connections yet. Find people you know in Discover.',
  requests: 'No requests waiting.',
  sent: 'No requests waiting for an answer.',
};

export default function NetworkScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ list?: string }>();
  const list: NetworkList =
    params.list === 'requests' || params.list === 'sent' ? params.list : 'connections';

  const lists = {
    connections: useNetwork('connections'),
    requests: useNetwork('requests'),
    sent: useNetwork('sent'),
  };
  const current = lists[list];

  return (
    <View style={styles.screen}>
      <FlatList
        data={current.data ?? []}
        keyExtractor={(member) => member.id}
        contentContainerStyle={styles.content}
        refreshing={current.isRefetching}
        onRefresh={current.refetch}
        ListHeaderComponent={
          <>
            <TabHeader title="My Network" />
            <Segments
              value={list}
              onChange={(name) => router.setParams({ list: name })}
              options={(['connections', 'requests', 'sent'] as const).map((name) => {
                const count = lists[name].data?.length;
                const label = `${name[0].toUpperCase()}${name.slice(1)}`;
                return { value: name, label: count === undefined ? label : `${label} ${count}` };
              })}
            />
          </>
        }
        renderItem={({ item }) => (
          <PersonRow
            member={item}
            showMutual
            footer={list === 'connections' ? undefined : <RequestActions member={item} />}
          />
        )}
        ListEmptyComponent={<QueryState query={current} empty={EMPTY[list]} />}
      />
    </View>
  );
}

function RequestActions({ member }: { member: MemberCard }) {
  const action = useConnectionAction(member.id);
  const pending = action.isPending ? action.variables.type : null;

  return (
    <View style={styles.actionArea}>
      <View style={styles.actions}>
        {member.connection === 'received' ? (
          <>
            <Button
              compact
              title="Accept"
              style={styles.action}
              loading={pending === 'accept'}
              disabled={pending === 'decline'}
              onPress={() => action.mutate({ type: 'accept' })}
            />
            <Button
              compact
              variant="outline"
              title="Decline"
              style={styles.action}
              loading={pending === 'decline'}
              disabled={pending === 'accept'}
              onPress={() => action.mutate({ type: 'decline' })}
            />
          </>
        ) : (
          <Button
            compact
            variant="outline"
            title="Cancel request"
            style={styles.action}
            loading={!!pending}
            onPress={() => action.mutate({ type: 'remove' })}
          />
        )}
      </View>
      {action.error && <ErrorMessage>{errorMessage(action.error)}</ErrorMessage>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  actionArea: { gap: 10 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1 },
});
