import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { forgotPasswordSchema, type ForgotPasswordForm } from '@/features/auth/schemas';
import { sendPasswordReset } from '@/services/authService';
import { colors } from '@/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { control, handleSubmit } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: params.email ?? '' },
  });
  const send = useMutation({
    mutationFn: ({ email }: ForgotPasswordForm) => sendPasswordReset(email),
  });
  const submit = handleSubmit((form) => send.mutate(form));

  return (
    <Screen
      footer={
        <>
          <Button
            title={send.isSuccess ? 'Send it again' : 'Send reset link'}
            loading={send.isPending}
            onPress={() => submit()}
          />
          <Button
            title="Back to log in"
            variant="outline"
            onPress={() => router.dismissTo('/login')}
          />
        </>
      }>
      <Heading style={styles.heading}>Reset your password</Heading>
      <Text style={styles.text}>
        Enter the email you signed up with. We will send you a link to choose a new password.
      </Text>
      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              label="Email"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              placeholder="kwame@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="go"
              onSubmitEditing={() => submit()}
            />
          )}
        />
        {send.error && <ErrorMessage>{send.error.message}</ErrorMessage>}
        {send.isSuccess && (
          <Text style={styles.text}>
            If {send.variables.email} has an account, a link is on its way. Open it on this phone.
          </Text>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 32 },
  text: { marginTop: 8, color: colors.textMuted, fontSize: 15, lineHeight: 23 },
  form: { gap: 16, paddingTop: 28 },
});
