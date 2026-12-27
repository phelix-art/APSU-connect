import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { loginSchema, type LoginForm } from '@/features/auth/schemas';
import { AuthServiceError, logIn } from '@/services/authService';
import { colors } from '@/theme';

const NOTICES: Record<string, string> = {
  'email-verified': 'Your email is verified. Log in to continue.',
  'password-changed': 'Your password is changed. Log in with the new one.',
};

type Params = { email?: string; notice?: string };

export default function LoginScreen() {
  const params = useLocalSearchParams<Params>();
  // The key empties the form when the person comes back with a new password.
  return <LoginContent key={params.notice} {...params} />;
}

function LoginContent({ email, notice }: Params) {
  const router = useRouter();
  const { control, getValues, handleSubmit, setFocus } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: email ?? '', password: '' },
  });

  // After a successful login the root layout switches to the member screens by itself.
  const login = useMutation({
    mutationFn: ({ email, password }: LoginForm) => logIn(email, password),
  });
  const submit = handleSubmit((form) => login.mutate(form));

  const needsVerification =
    login.error instanceof AuthServiceError && login.error.code === 'email_not_confirmed';

  return (
    <Screen
      footer={
        <Text style={styles.signup}>
          New here?{' '}
          <Text
            accessibilityRole="link"
            style={styles.link}
            onPress={() => router.replace('/signup')}>
            Sign up with your year group code
          </Text>
        </Text>
      }>
      <Image
        source={require('@/assets/images/apsu-crest.png')}
        style={styles.crest}
        accessibilityLabel="St Augustine's Past Students Union crest"
      />
      <Heading style={styles.center}>Welcome back</Heading>
      <Text style={styles.subtitle}>Log in to APSU Connect</Text>

      {!!notice && !!NOTICES[notice] && <Text style={styles.notice}>{NOTICES[notice]}</Text>}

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
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('password')}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              label="Password"
              password
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={() => submit()}
            />
          )}
        />
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() =>
            router.push({ pathname: '/forgot-password', params: { email: getValues('email') } })
          }
          style={styles.forgot}>
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>
        {login.error && <ErrorMessage>{login.error.message}</ErrorMessage>}
        {needsVerification && (
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              router.push({
                pathname: '/verify-email',
                params: { email: login.variables?.email },
              })
            }>
            <Text style={styles.link}>Enter the code from the email</Text>
          </Pressable>
        )}
      </View>

      <Button title="Log in" onPress={() => submit()} loading={login.isPending} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  crest: { width: 104, height: 104, alignSelf: 'center' },
  center: { marginTop: 16, textAlign: 'center' },
  subtitle: { marginTop: 6, color: colors.textMuted, fontSize: 15, textAlign: 'center' },
  notice: {
    marginTop: 16,
    padding: 12,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.tint,
    color: colors.heading,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  form: { gap: 16, paddingTop: 32, paddingBottom: 28 },
  forgot: { alignSelf: 'flex-start' },
  link: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  signup: { color: colors.textMuted, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
