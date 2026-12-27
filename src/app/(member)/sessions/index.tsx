import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { Segments } from '@/components/ui/Segments';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import { useOpenChat } from '@/features/messages/queries';
import { useMySessions, useSessionChange } from '@/features/sessions/queries';
import { errorMessage } from '@/services/errors';
import { cancelSession, respondToSession, type MentoringSession } from '@/services/sessionService';
import { colors, headingFont } from '@/theme';
import { confirm } from '@/utils/confirm';
import { ghanaShortDate, ghanaTime } from '@/utils/dates';

const isUpcoming = (session: MentoringSession) =>
  session.status === 'requested' || session.status === 'confirmed';

export default function SessionsScreen() {
  const [list, setList] = useState<'upcoming' | 'past'>('upcoming');
  const sessions = useMySessions();
  const all = sessions.data ?? [];
  // They arrive oldest first, which is right for upcoming ones.
  const shown =
    list === 'upcoming'
      ? all.filter(isUpcoming)
      : all.filter((session) => !isUpcoming(session)).reverse();

  return (
    <View style={styles.screen}>
      <TopBar title="My sessions" />
      <FlatList
        data={shown}
        keyExtractor={(session) => session.id}
        contentContainerStyle={styles.content}
        refreshing={sessions.isRefetching}
        onRefresh={sessions.refetch}
        ListHeaderComponent={
          <Segments
            value={list}
            onChange={setList}
            options={[
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
            ]}
          />
        }
        renderItem={({ item }) => <SessionCard session={item} />}
        ListEmptyComponent={
          <QueryState
            query={sessions}
            empty={
              list === 'upcoming'
                ? 'No sessions planned. Open the profile of a connection who mentors to book one.'
                : 'No past sessions.'
            }
          />
        }
      />
    </View>
  );
}

function SessionCard({ session }: { session: MentoringSession }) {
  const router = useRouter();
  const respond = useSessionChange((accept: boolean) => respondToSession(session.id, accept));
  const cancel = useSessionChange(cancelSession);
  const openChat = useOpenChat();
  const error = respond.error ?? cancel.error ?? openChat.error;

  const isRequest = session.status === 'requested';
  const askToCancel = () =>
    confirm(
      isRequest ? 'Cancel this request?' : 'Cancel this session?',
      `${session.topic} with ${session.person_name}, ${ghanaShortDate(session.scheduled_at)}.`,
      'Yes, cancel',
      () => cancel.mutate(session.id),
    );

  return (
    <Card style={styles.card}>
      <View style={styles.person}>
        <MemberAvatar
          id={session.person_id}
          name={session.person_name}
          photo={session.person_photo}
        />
        <View style={styles.text}>
          <Text numberOfLines={1} style={styles.name}>
            {session.person_name}
          </Text>
          <Text style={styles.detail}>{session.topic}</Text>
          <Text style={styles.detail}>{session.am_mentor ? 'You mentor' : 'Your mentor'}</Text>
        </View>
        <Status status={session.status} />
      </View>
      <Text style={styles.detail}>
        {ghanaShortDate(session.scheduled_at)} · {ghanaTime(session.scheduled_at)} (Ghana time)
      </Text>

      {isRequest && session.am_mentor && (
        <View style={styles.buttons}>
          <Button
            compact
            title="Accept"
            style={styles.button}
            loading={respond.isPending && respond.variables}
            disabled={respond.isPending && !respond.variables}
            onPress={() => respond.mutate(true)}
          />
          <Button
            compact
            title="Decline"
            variant="outline"
            style={styles.button}
            loading={respond.isPending && !respond.variables}
            disabled={respond.isPending && respond.variables}
            onPress={() => respond.mutate(false)}
          />
        </View>
      )}
      {isRequest && !session.am_mentor && (
        <Button
          compact
          title="Cancel request"
          variant="outline"
          loading={cancel.isPending}
          onPress={askToCancel}
        />
      )}
      {session.status === 'confirmed' && (
        <View style={styles.buttons}>
          <Button
            compact
            title={session.am_mentor ? 'Message' : 'Message mentor'}
            style={styles.button}
            loading={openChat.isPending}
            onPress={() => openChat.mutate(session.person_id)}
          />
          <Button
            compact
            title="Cancel"
            variant="outline"
            style={styles.button}
            loading={cancel.isPending}
            onPress={askToCancel}
          />
        </View>
      )}
      {session.rating !== null && (
        <View style={styles.feedback}>
          <Text accessibilityLabel={`${session.rating} out of 5 stars`} style={styles.stars}>
            {'★'.repeat(session.rating)}
            {'☆'.repeat(5 - session.rating)}
          </Text>
          {!!session.comment && <Text style={styles.detail}>{session.comment}</Text>}
        </View>
      )}
      {session.status === 'completed' && !session.am_mentor && session.rating === null && (
        <Button
          compact
          title="Give feedback"
          onPress={() => router.push(`/sessions/feedback/${session.id}`)}
        />
      )}
      {error && <ErrorMessage>{errorMessage(error)}</ErrorMessage>}
    </Card>
  );
}

const STATUS_COLORS = {
  requested: { backgroundColor: '#FDF1D3', color: '#6B5310' },
  confirmed: { backgroundColor: colors.tint, color: colors.heading },
  completed: { backgroundColor: colors.tint, color: colors.heading },
  cancelled: { backgroundColor: '#ECEFED', color: colors.textMuted },
};

function Status({ status }: { status: MentoringSession['status'] }) {
  const { backgroundColor, color } = STATUS_COLORS[status];
  return (
    <View style={[styles.status, { backgroundColor }]}>
      <Text style={[styles.statusText, { color }]}>
        {status[0].toUpperCase()}
        {status.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, padding: 20 },
  card: { gap: 12 },
  person: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  status: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontFamily: headingFont, fontSize: 12 },
  buttons: { flexDirection: 'row', gap: 10 },
  button: { flex: 1 },
  feedback: { gap: 4 },
  stars: { color: '#C99A1E', fontSize: 18 },
});
