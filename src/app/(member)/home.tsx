import { useMutation, useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { useAuth } from '@/features/auth/AuthContext';
import { logOut } from '@/services/authService';
import { getProfile } from '@/services/profileService';
import { colors, headingFont, screenPadding } from '@/theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

const STATUS_MESSAGES = {
  active: 'You are logged in. The home feed is built in a later stage.',
  pending: 'Your account is waiting for an admin to approve it.',
  suspended: 'Your account is suspended. Please contact an APSU admin.',
};

/** A stand-in that proves login works. The designed home screen replaces it later. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const profile = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => getProfile(userId),
    enabled: !!userId,
  });
  const logout = useMutation({ mutationFn: logOut });

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Image source={require('@/assets/images/apsu-crest.png')} style={styles.crest} />
        <View style={styles.names}>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text numberOfLines={1} style={styles.name}>
            {profile.data?.full_name ?? ' '}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + screenPadding }]}>
        <View style={styles.card}>
          {profile.data && <Text style={styles.text}>{STATUS_MESSAGES[profile.data.status]}</Text>}
          {profile.isPending && <Text style={styles.text}>Loading your profile…</Text>}
          {profile.isError && (
            <>
              <ErrorMessage>Could not load your profile.</ErrorMessage>
              <Button title="Try again" variant="outline" onPress={() => profile.refetch()} />
            </>
          )}
        </View>
        <Button
          title="Log out"
          variant="outline"
          onPress={() => logout.mutate()}
          loading={logout.isPending}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: colors.green,
  },
  crest: { width: 48, height: 48 },
  names: { flex: 1 },
  greeting: { color: '#E4EFE8', fontSize: 13 },
  name: { color: colors.onGreen, fontFamily: headingFont, fontSize: 20 },
  content: { gap: 16, padding: 20 },
  card: {
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 16,
    backgroundColor: colors.background,
  },
  text: { color: colors.text, fontSize: 15, lineHeight: 22 },
});
