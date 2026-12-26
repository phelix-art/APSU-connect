import { useMutation } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { resendVerificationEmail } from '@/services/authService';
import { colors } from '@/theme';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const resend = useMutation({ mutationFn: resendVerificationEmail });

  if (!email) return <Redirect href="/login" />;

  return (
    <Screen
      footer={
        <>
          <Button
            title="Log in"
            onPress={() => router.replace({ pathname: '/login', params: { email } })}
          />
          <Button
            title="Send the email again"
            variant="outline"
            onPress={() => resend.mutate(email)}
            loading={resend.isPending}
          />
        </>
      }>
      <View style={styles.badge}>
        <Icon name="mail" size={32} color={colors.green} />
      </View>
      <Heading style={styles.center}>Check your email</Heading>
      <Text style={styles.text}>
        We sent a link to <Text style={styles.email}>{email}</Text>. Open it to verify your email,
        then come back here and log in.
      </Text>
      <Text style={styles.text}>
        No email? Look in your spam folder. If you already have an account with this address, just
        log in.
      </Text>
      <View style={styles.status}>
        {resend.isSuccess && <Text style={styles.text}>Sent. It can take a minute to arrive.</Text>}
        {resend.error && <ErrorMessage>{resend.error.message}</ErrorMessage>}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 80,
    height: 80,
    marginTop: 48,
    marginBottom: 20,
    borderRadius: 40,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.tint,
  },
  center: { textAlign: 'center' },
  text: { marginTop: 12, color: colors.textMuted, fontSize: 15, lineHeight: 23, textAlign: 'center' },
  email: { color: colors.text, fontWeight: '600' },
  status: { marginTop: 12 },
});
