import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useLinkingURL } from 'expo-linking';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { QueryState } from '@/components/ui/QueryState';
import { Screen } from '@/components/ui/Screen';
import { PasswordFields } from '@/features/auth/PasswordFields';
import { resetPasswordSchema, type ResetPasswordForm } from '@/features/auth/schemas';
import { openPasswordResetLink, setNewPassword } from '@/services/authService';
import { colors } from '@/theme';

/**
 * The link in the password reset email opens this screen. It sits outside the
 * (public) and (member) groups because opening the link also logs the person in.
 */
export default function ResetPasswordScreen() {
  const router = useRouter();
  const url = useLinkingURL();
  // A link works once, so the answer is kept and never asked for again.
  const link = useQuery({
    queryKey: ['password-reset-link', url],
    queryFn: () => openPasswordResetLink(url ?? ''),
    enabled: !!url,
    staleTime: Infinity,
    retry: false,
  });

  if (link.data) return <NewPasswordForm />;
  if (link.isPending) {
    return (
      <Screen>
        <QueryState query={link} />
      </Screen>
    );
  }
  return (
    <Screen
      footer={
        <Button title="Send a new link" onPress={() => router.replace('/forgot-password')} />
      }>
      <Heading style={styles.heading}>This link has expired</Heading>
      <Text style={styles.text}>Reset links work once and only for a short time.</Text>
    </Screen>
  );
}

function NewPasswordForm() {
  const router = useRouter();
  const { control, handleSubmit } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const save = useMutation({
    mutationFn: ({ password }: ResetPasswordForm) => setNewPassword(password),
    onSuccess: () => router.replace('/home'),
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
  text: { marginTop: 8, color: colors.textMuted, fontSize: 15, lineHeight: 23 },
  form: { gap: 16, paddingTop: 28 },
});
