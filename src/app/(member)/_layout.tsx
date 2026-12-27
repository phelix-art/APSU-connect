import { useMutation, useQuery } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Heading } from '@/components/ui/Heading';
import { QueryState } from '@/components/ui/QueryState';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthContext';
import { LiveProvider } from '@/features/messages/LiveContext';
import { logOut } from '@/services/authService';
import { getAccountStatus } from '@/services/profileService';
import { colors } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** Suspended and pending members stop here. The database refuses them as well. */
export default function MemberLayout() {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const status = useQuery({
    queryKey: ['account-status', userId],
    queryFn: () => getAccountStatus(userId),
    enabled: !!userId,
  });
  const logout = useMutation({ mutationFn: logOut });

  if (status.data === 'active') {
    return (
      <LiveProvider userId={userId}>
        <Stack screenOptions={{ headerShown: false }} />
      </LiveProvider>
    );
  }

  return (
    <Screen footer={<Button title="Log out" variant="outline" onPress={() => logout.mutate()} />}>
      {status.data ? (
        <View style={styles.blocked}>
          <Heading>
            {status.data === 'pending' ? 'Waiting for approval' : 'Account suspended'}
          </Heading>
          <Text style={styles.text}>
            {status.data === 'pending'
              ? 'An APSU admin needs to approve your account before you can come in.'
              : 'You cannot use APSU Connect at the moment. Please contact an APSU admin.'}
          </Text>
          <Button title="Check again" loading={status.isFetching} onPress={() => status.refetch()} />
        </View>
      ) : (
        <QueryState query={status} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  blocked: { gap: 16, paddingTop: 48 },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 23 },
});
