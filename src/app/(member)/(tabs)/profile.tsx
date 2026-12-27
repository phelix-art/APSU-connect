import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { MenuRow } from '@/components/ui/MenuRow';
import { QueryState } from '@/components/ui/QueryState';
import { ProfileDetails } from '@/features/members/ProfileDetails';
import { ProfileHeader } from '@/features/members/ProfileHeader';
import { useMyProfile } from '@/features/members/queries';
import { colors } from '@/theme';

export default function MyProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useMyProfile();

  if (!profile.data) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <QueryState query={profile} empty="Could not find your profile." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen}>
      <ProfileHeader member={profile.data} />
      <View style={styles.content}>
        <Card style={styles.menu}>
          <MenuRow icon="person" title="Edit profile" onPress={() => router.push('/profile/edit')} />
          <MenuRow icon="camera" title="Photos" onPress={() => router.push('/profile/photos')} />
          <MenuRow
            icon="calendar"
            title="My sessions"
            onPress={() => router.push('/sessions')}
          />
          {profile.data.role !== 'junior' && (
            <MenuRow
              icon="clock"
              title="Mentoring hours"
              onPress={() => router.push('/profile/hours')}
            />
          )}
          <MenuRow icon="settings" title="Settings" onPress={() => router.push('/settings')} />
        </Card>
        <ProfileDetails member={profile.data} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, padding: 20 },
  menu: { paddingHorizontal: 0, paddingVertical: 4, overflow: 'hidden' },
});
