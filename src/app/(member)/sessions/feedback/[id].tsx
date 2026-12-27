import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { TextField } from '@/components/ui/TextField';
import { PersonHeaderCard } from '@/features/sessions/PersonHeaderCard';
import { useMySessions, useSessionChange } from '@/features/sessions/queries';
import { errorMessage } from '@/services/errors';
import { giveFeedback } from '@/services/sessionService';
import { colors, headingFont } from '@/theme';
import { ghanaShortDate } from '@/utils/dates';

export default function FeedbackScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessions = useMySessions();
  const session = sessions.data?.find((item) => item.id === id);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const save = useSessionChange(giveFeedback, () => router.back());

  if (!session) {
    return (
      <FormScreen title="Session feedback">
        <QueryState query={sessions} empty="This session could not be found." />
      </FormScreen>
    );
  }

  return (
    <FormScreen
      title="Session feedback"
      footer={
        <>
          {save.error && <ErrorMessage>{errorMessage(save.error)}</ErrorMessage>}
          <Button
            title="Submit feedback"
            loading={save.isPending}
            disabled={rating === 0}
            onPress={() => save.mutate({ id, rating, comment })}
          />
        </>
      }>
      <PersonHeaderCard
        id={session.person_id}
        name={session.person_name}
        photo={session.person_photo}
        detail={`${session.topic} · ${ghanaShortDate(session.scheduled_at)}`}
      />
      <Text accessibilityRole="header" style={styles.question}>
        How was your session?
      </Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
            accessibilityState={{ selected: star === rating }}
            onPress={() => setRating(star)}>
            <Text style={styles.star}>{star <= rating ? '★' : '☆'}</Text>
          </Pressable>
        ))}
      </View>
      <TextField
        label="Comments"
        placeholder="Share what was helpful"
        value={comment}
        onChangeText={setComment}
        maxLength={1000}
        multiline
      />
      <Text style={styles.note}>Only you and {session.person_name} can see this.</Text>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  question: {
    marginTop: 8,
    color: colors.text,
    fontFamily: headingFont,
    fontSize: 20,
    textAlign: 'center',
  },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  star: { color: '#C99A1E', fontSize: 40, lineHeight: 48 },
  note: { color: colors.textMuted, fontSize: 13 },
});
