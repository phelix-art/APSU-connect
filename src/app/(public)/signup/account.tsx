import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { accountSchema, type AccountForm } from '@/features/auth/schemas';
import { useSignup } from '@/features/signup/SignupContext';
import { StepHeader } from '@/features/signup/StepHeader';
import { colors } from '@/theme';

export default function AccountStep() {
  const router = useRouter();
  const { verifiedCode, account, setAccount } = useSignup();
  const { control, handleSubmit, setFocus } = useForm<AccountForm>({
    resolver: zodResolver(accountSchema),
    defaultValues: account ?? { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const submit = handleSubmit((form) => {
    setAccount(form);
    router.push('/signup/conduct');
  });

  if (!verifiedCode) return <Redirect href="/signup" />;

  return (
    <Screen
      footer={
        <>
          <Button title="Continue" onPress={() => submit()} />
          <Button title="Back" variant="outline" onPress={() => router.dismissTo('/signup')} />
        </>
      }>
      <StepHeader step={2} />
      <View style={styles.verified}>
        <Icon name="checkCircle" size={22} color={colors.heading} />
        <View>
          <Text style={styles.verifiedTitle}>Code verified</Text>
          <Text style={styles.verifiedGroup}>{verifiedCode.yearGroup.name}</Text>
        </View>
      </View>
      <Heading>Create your account</Heading>

      <View style={styles.form}>
        <Controller
          control={control}
          name="fullName"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              label="Full name"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              placeholder="Kwame Mensah"
              autoCapitalize="words"
              autoComplete="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('email')}
            />
          )}
        />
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
              autoComplete="new-password"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('confirmPassword')}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              label="Confirm password"
              password
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="new-password"
              returnKeyType="go"
              onSubmitEditing={() => submit()}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.green,
    borderRadius: 16,
    backgroundColor: colors.tint,
  },
  verifiedTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  verifiedGroup: { color: colors.textMuted, fontSize: 13 },
  form: { gap: 16, paddingTop: 16 },
});
