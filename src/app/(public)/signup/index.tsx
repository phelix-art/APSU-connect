import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Screen } from '@/components/ui/Screen';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { yearGroupCodeSchema, type YearGroupCodeForm } from '@/features/auth/schemas';
import { useSignup } from '@/features/signup/SignupContext';
import { StepHeader } from '@/features/signup/StepHeader';
import { verifyYearGroupCode } from '@/services/authService';
import { listYearGroups } from '@/services/yearGroupService';
import { colors } from '@/theme';

export default function YearGroupStep() {
  const router = useRouter();
  const { setVerifiedCode } = useSignup();
  const yearGroups = useQuery({ queryKey: ['year-groups'], queryFn: listYearGroups });
  const options = yearGroups.data ?? [];

  const { control, handleSubmit } = useForm<YearGroupCodeForm>({
    resolver: zodResolver(yearGroupCodeSchema),
    defaultValues: { yearGroupId: '', code: '' },
  });

  const verify = useMutation({
    mutationFn: verifyYearGroupCode,
    onSuccess: (_result, { yearGroupId, code }) => {
      const yearGroup = options.find((option) => option.id === yearGroupId);
      if (!yearGroup) return;
      setVerifiedCode({ yearGroup, code });
      router.push('/signup/account');
    },
  });
  const submit = handleSubmit((form) => verify.mutate(form));

  let placeholder = 'Choose your year group';
  if (yearGroups.isPending) placeholder = 'Loading year groups…';
  else if (yearGroups.isSuccess && options.length === 0) placeholder = 'No year groups are open yet';

  return (
    <Screen
      footer={
        <>
          <Button title="Verify code" onPress={() => submit()} loading={verify.isPending} />
          <Button title="Back" variant="outline" onPress={() => router.dismissTo('/')} />
        </>
      }>
      <StepHeader step={1} />
      <Heading>Join your year group</Heading>
      <Text style={styles.intro}>
        Choose your year group and enter its unique code. Your account is only created after the
        code is verified.
      </Text>

      <View style={styles.form}>
        <Controller
          control={control}
          name="yearGroupId"
          render={({ field, fieldState }) => (
            <SelectField
              label="Year group"
              placeholder={placeholder}
              options={options}
              value={field.value}
              onChange={(id) => {
                field.onChange(id);
                verify.reset();
              }}
              error={fieldState.error?.message}
              disabled={options.length === 0}
            />
          )}
        />
        {yearGroups.isError && (
          <View style={styles.retry}>
            <ErrorMessage>Could not load the year groups.</ErrorMessage>
            <Pressable accessibilityRole="button" onPress={() => yearGroups.refetch()}>
              <Text style={styles.link}>Try again</Text>
            </Pressable>
          </View>
        )}
        <Controller
          control={control}
          name="code"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              label="Access code"
              value={field.value}
              onChangeText={(text) => {
                field.onChange(text);
                verify.reset();
              }}
              onBlur={field.onBlur}
              error={fieldState.error?.message ?? verify.error?.message}
              placeholder="APSU-••••"
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="go"
              onSubmitEditing={() => submit()}
              style={styles.code}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 8, color: colors.textMuted, fontSize: 15, lineHeight: 23 },
  form: { gap: 16, paddingTop: 28 },
  retry: { gap: 8 },
  link: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  code: { letterSpacing: 2 },
});
