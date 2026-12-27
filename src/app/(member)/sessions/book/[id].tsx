import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { TextField } from '@/components/ui/TextField';
import { useMember } from '@/features/members/queries';
import { PersonHeaderCard } from '@/features/sessions/PersonHeaderCard';
import { useMentorSlots, useSessionChange } from '@/features/sessions/queries';
import { errorMessage } from '@/services/errors';
import { bookSession } from '@/services/sessionService';
import { colors } from '@/theme';
import { ghanaDay, ghanaTime } from '@/utils/dates';

export default function BookSessionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const mentor = useMember(id);
  const slots = useMentorSlots(id);
  const [chosenDay, setChosenDay] = useState('');
  const [chosenSlot, setChosenSlot] = useState('');
  const [topic, setTopic] = useState('');
  const [topicError, setTopicError] = useState('');
  const book = useSessionChange(bookSession, () => router.replace('/sessions'));

  const days = [...new Set(slots.data?.map((slot) => slot.slice(0, 10)))];
  const day = days.includes(chosenDay) ? chosenDay : (days[0] ?? '');
  const times = slots.data?.filter((slot) => slot.startsWith(day)) ?? [];
  // Someone else may take the hour while this screen is open.
  const slot = times.includes(chosenSlot) ? chosenSlot : '';

  const submit = () => {
    if (topic.trim().length < 3) {
      setTopicError('Say what you want to talk about');
      return;
    }
    book.mutate({ mentorId: id, slot, topic });
  };

  if (!mentor.data || !slots.data?.length) {
    const query = mentor.data ? slots : mentor;
    return (
      <FormScreen title="Book a session">
        <QueryState
          query={query}
          empty={
            mentor.data
              ? `${mentor.data.full_name} has no free hours in the next three weeks.`
              : 'This member is no longer on APSU Connect.'
          }
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen
      title="Book a session"
      footer={
        <>
          {book.error && <ErrorMessage>{errorMessage(book.error)}</ErrorMessage>}
          <Button
            title="Request session"
            loading={book.isPending}
            disabled={!slot}
            onPress={submit}
          />
        </>
      }>
      <PersonHeaderCard
        id={id}
        name={mentor.data.full_name}
        photo={mentor.data.avatar_url}
        detail={mentor.data.department ? `${mentor.data.department} mentor` : 'Mentor'}
      />
      <View style={styles.section}>
        <Text style={styles.title}>Choose a day</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.days}
          contentContainerStyle={styles.dayRow}>
          {days.map((date) => (
            <Chip
              key={date}
              label={ghanaDay(date)}
              selected={date === day}
              onPress={() => setChosenDay(date)}
            />
          ))}
        </ScrollView>
      </View>
      <View style={styles.section}>
        <Text style={styles.title}>Choose a time</Text>
        <View style={styles.chips}>
          {times.map((time) => (
            <Chip
              key={time}
              label={ghanaTime(time)}
              selected={time === slot}
              onPress={() => setChosenSlot(time)}
            />
          ))}
        </View>
        <Text style={styles.note}>Sessions last one hour. Times are Ghana time.</Text>
      </View>
      <TextField
        label="Topic"
        placeholder="Engineering internships"
        value={topic}
        onChangeText={(text) => {
          setTopic(text);
          setTopicError('');
        }}
        error={topicError}
        maxLength={120}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  // Lets the days scroll to the edges of the screen.
  days: { marginHorizontal: -20 },
  dayRow: { gap: 8, paddingHorizontal: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { color: colors.textMuted, fontSize: 13 },
});
