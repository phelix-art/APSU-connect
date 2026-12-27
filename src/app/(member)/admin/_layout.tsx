import { Redirect, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { QueryState } from '@/components/ui/QueryState';
import { useMyProfile } from '@/features/members/queries';
import { colors } from '@/theme';

/** Hides the admin screens from members. The database checks the role again on every change. */
export default function AdminLayout() {
  const profile = useMyProfile();
  if (profile.data?.role === 'admin') return <Stack screenOptions={{ headerShown: false }} />;
  if (profile.data) return <Redirect href="/home" />;
  return (
    <View style={styles.screen}>
      <QueryState query={profile} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', backgroundColor: colors.surface },
});
