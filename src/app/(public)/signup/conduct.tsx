import { useMutation } from '@tanstack/react-query';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Heading } from '@/components/ui/Heading';
import { Screen } from '@/components/ui/Screen';
import { ConductCard } from '@/features/auth/ConductCard';
import { useSignup } from '@/features/signup/SignupContext';
import { StepHeader } from '@/features/signup/StepHeader';
import { registerWithCode } from '@/services/authService';

export default function ConductStep() {
  const router = useRouter();
  const { verifiedCode, account } = useSignup();
  const [hasAgreed, setHasAgreed] = useState(false);

  const register = useMutation({
    mutationFn: registerWithCode,
    onSuccess: ({ needsEmailVerification }, { email }) => {
      router.replace({
        pathname: needsEmailVerification ? '/verify-email' : '/login',
        params: { email },
      });
    },
  });

  if (!verifiedCode || !account) return <Redirect href="/signup" />;

  const createAccount = () =>
    register.mutate({
      yearGroupId: verifiedCode.yearGroup.id,
      code: verifiedCode.code,
      fullName: account.fullName,
      email: account.email,
      password: account.password,
    });

  return (
    <Screen
      footer={
        <>
          <Button
            title="Create account"
            onPress={createAccount}
            loading={register.isPending}
            disabled={!hasAgreed}
          />
          <Button
            title="Back"
            variant="outline"
            onPress={() => router.dismissTo('/signup/account')}
            disabled={register.isPending}
          />
        </>
      }>
      <StepHeader step={3} />
      <Heading>Our code of conduct</Heading>

      <View style={styles.rules}>
        <ConductCard />
      </View>

      <Checkbox
        label="I agree to the code of conduct and privacy policy"
        checked={hasAgreed}
        onChange={setHasAgreed}
      />
      {register.error && (
        <View style={styles.error}>
          <ErrorMessage>{register.error.message}</ErrorMessage>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rules: { marginVertical: 20 },
  error: { marginTop: 16 },
});
