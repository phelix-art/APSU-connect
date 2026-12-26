import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { ProfileDetails } from '@/features/members/ProfileDetails';
import { ProfileHeader } from '@/features/members/ProfileHeader';
import { useConnectionAction, useMember } from '@/features/members/queries';
import { errorMessage } from '@/services/errors';
import type { Member } from '@/services/memberService';
import { colors } from '@/theme';
import { confirm } from '@/utils/confirm';

export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const member = useMember(id);
  const { session } = useAuth();
  const isMe = id === session?.user.id;
  const [note, setNote] = useState('');

  return (
    <View style={styles.screen}>
      <TopBar title="Profile" />
      {member.data ? (
        <KeyboardAvoidingView behavior="padding" style={styles.fill}>
          <ScrollView keyboardShouldPersistTaps="handled" style={styles.fill}>
            <ProfileHeader member={member.data} />
            <View style={styles.details}>
              {member.data.request_message && (
                <Card style={styles.request}>
                  <Text style={styles.requestTitle}>{member.data.full_name} wrote</Text>
                  <Text style={styles.requestText}>{member.data.request_message}</Text>
                </Card>
              )}
              <ProfileDetails member={member.data} />
              {!isMe && member.data.connection === 'none' && (
                <TextField
                  label="Add a note to your request (optional)"
                  placeholder={`Say hello to ${member.data.full_name.split(' ')[0]}`}
                  value={note}
                  onChangeText={setNote}
                  maxLength={300}
                  multiline
                />
              )}
            </View>
          </ScrollView>
          {!isMe && <ConnectionBar member={member.data} note={note} />}
        </KeyboardAvoidingView>
      ) : (
        <QueryState query={member} empty="This member is no longer on APSU Connect." />
      )}
    </View>
  );
}

function ConnectionBar({ member, note }: { member: Member; note: string }) {
  const insets = useSafeAreaInsets();
  const action = useConnectionAction(member.id);
  const pending = action.isPending ? action.variables.type : null;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
      {action.error && <ErrorMessage>{errorMessage(action.error)}</ErrorMessage>}
      <View style={styles.buttons}>
        {member.connection === 'none' && (
          <Button
            title="Connect"
            style={styles.button}
            loading={!!pending}
            onPress={() => action.mutate({ type: 'connect', message: note })}
          />
        )}
        {member.connection === 'received' && (
          <>
            <Button
              title="Decline"
              variant="outline"
              style={styles.button}
              loading={pending === 'decline'}
              disabled={pending === 'accept'}
              onPress={() => action.mutate({ type: 'decline' })}
            />
            <Button
              title="Accept"
              style={styles.button}
              loading={pending === 'accept'}
              disabled={pending === 'decline'}
              onPress={() => action.mutate({ type: 'accept' })}
            />
          </>
        )}
        {member.connection === 'sent' && (
          <Button
            title="Cancel request"
            variant="outline"
            style={styles.button}
            loading={!!pending}
            onPress={() => action.mutate({ type: 'remove' })}
          />
        )}
        {member.connection === 'connected' && (
          <Button
            title="Remove connection"
            variant="outline"
            style={styles.button}
            loading={!!pending}
            onPress={() =>
              confirm(
                'Remove connection?',
                `You and ${member.full_name} will no longer be connected.`,
                'Remove',
                () => action.mutate({ type: 'remove' }),
              )
            }
          />
        )}
        {member.connection === 'declined' && (
          <Text style={styles.declined}>
            {member.full_name.split(' ')[0]} declined your request. They can still ask to connect
            with you.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  fill: { flex: 1 },
  details: { gap: 12, padding: 20 },
  request: { gap: 6, borderColor: colors.green, backgroundColor: colors.tint },
  requestTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  requestText: { color: colors.text, fontSize: 15, lineHeight: 22 },
  bar: {
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.background,
  },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1 },
  declined: { flex: 1, color: colors.textMuted, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
