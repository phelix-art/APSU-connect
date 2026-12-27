import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Screen } from '@/components/ui/Screen';
import { EmailCodeScreen } from '@/features/auth/EmailCodeScreen';
import { PasswordFields } from '@/features/auth/PasswordFields';
import { resetPasswordSchema, type ResetPasswordForm } from '@/features/auth/schemas';
import { sendPasswordReset, verifyResetCode } from '@/services/authService';

type SavePassword = (password: string) => Promise<void>;

/** Asks for the emailed code, then for a new password, then goes back to log in. */
export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [savePassword, setSavePassword] = useState<SavePassword>();

  if (!email) return <Redirect href="/forgot-password" />;
  if (savePassword) return <NewPasswordForm email={email} savePassword={savePassword} />;
  return (
    <EmailCodeScreen
      email={email}
      help="No email? Look in your spam folder, and check that this is the address you signed up with."
      verify={verifyResetCode}
      resend={sendPasswordReset}
      // The extra function stops React from calling savePassword itself.
      onVerified={(save) => setSavePassword(() => save)}
      onLogIn={() => router.replace({ pathname: '/login', params: { email } })}
    />
  );
}

type FormProps = { email: string; savePassword: SavePassword };

function NewPasswordForm({ email, savePassword }: FormProps) {
  const router = useRouter();
  const { control, handleSubmit } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const save = useMutation({
    mutationFn: ({ password }: ResetPasswordForm) => savePassword(password),
    onSuccess: () =>
      router.dismissTo({ pathname: '/login', params: { email, notice: 'password-changed' } }),
  });
  const submit = handleSubmit((form) => save.mutate(form));

  return (
    <Screen
      footer={
        <Button title="Save new password" loading={save.isPending} onPress={() => submit()} />
      }>
      <Heading style={styles.heading}>Choose a new password</Heading>
      <View style={styles.form}>
        <PasswordFields control={control} />
        {save.error && <ErrorMessage>{save.error.message}</ErrorMessage>}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 32 },
  form: { gap: 16, paddingTop: 28 },
});
