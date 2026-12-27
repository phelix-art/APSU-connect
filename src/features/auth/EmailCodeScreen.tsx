import { useMutation } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors } from '@/theme';

type Props<T> = {
  email: string;
  /** What to do when no email comes. */
  help: ReactNode;
  verify: (email: string, code: string) => Promise<T>;
  resend: (email: string) => Promise<void>;
  onVerified: (result: T) => void;
  onLogIn: () => void;
};

/** Asks for the code we emailed, for verifying an email or resetting a password. */
export function EmailCodeScreen<T>({
  email,
  help,
  verify,
  resend,
  onVerified,
  onLogIn,
}: Props<T>) {
  const [code, setCode] = useState('');
  const check = useMutation({
    mutationFn: () => verify(email, code),
    onSuccess: onVerified,
  });
  const sendAgain = useMutation({
    mutationFn: () => resend(email),
    onSuccess: () => {
      setCode('');
      check.reset();
    },
  });
  // Supabase codes have 6 digits, or up to 10 if that is changed in the dashboard.
  const isComplete = code.length >= 6;
  const error = check.error ?? sendAgain.error;

  return (
    <Screen
      footer={
        <>
          <Button
            title="Continue"
            loading={check.isPending}
            disabled={!isComplete}
            onPress={() => check.mutate()}
          />
          <Button
            title="Send a new code"
            variant="outline"
            loading={sendAgain.isPending}
            onPress={() => sendAgain.mutate()}
          />
        </>
      }>
      <View style={styles.badge}>
        <Icon name="mail" size={32} color={colors.green} />
      </View>
      <Heading style={styles.center}>Check your email</Heading>
      <Text style={styles.text}>
        Type the code we sent to <Text style={styles.strong}>{email}</Text>.
      </Text>
      <View style={styles.form}>
        <TextField
          label="Code"
          placeholder="123456"
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 10))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          returnKeyType="go"
          onSubmitEditing={() => isComplete && !check.isPending && check.mutate()}
        />
        {error && <ErrorMessage>{error.message}</ErrorMessage>}
        {sendAgain.isSuccess && !error && (
          <Text style={styles.text}>Sent. Use the newest code. It can take a minute to arrive.</Text>
        )}
      </View>
      <Text style={styles.text}>{help}</Text>
      <Text accessibilityRole="link" onPress={onLogIn} style={[styles.text, styles.link]}>
        Back to log in
      </Text>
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
  strong: { color: colors.text, fontWeight: '600' },
  form: { gap: 8, paddingTop: 20 },
  link: { paddingVertical: 8, color: colors.heading, fontWeight: '600' },
});
