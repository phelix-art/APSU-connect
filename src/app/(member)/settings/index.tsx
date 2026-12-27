import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MenuRow } from '@/components/ui/MenuRow';
import { useAuth } from '@/features/auth/AuthContext';
import { logOut } from '@/services/authService';
import { colors } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const logout = useMutation({ mutationFn: logOut });

  return (
    <FormScreen title="Settings">
      <Text style={styles.email}>Logged in as {session?.user.email}</Text>
      <Card style={styles.menu}>
        <MenuRow
          icon="settings"
          title="Change password"
          onPress={() => router.push('/settings/password')}
        />
        <MenuRow
          icon="checkCircle"
          title="Code of conduct"
          onPress={() => router.push('/settings/conduct')}
        />
      </Card>
      <Button
        title="Log out"
        variant="outline"
        loading={logout.isPending}
        onPress={() => logout.mutate()}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  email: { color: colors.textMuted, fontSize: 14 },
  menu: { paddingHorizontal: 0, paddingVertical: 4, overflow: 'hidden' },
});
