import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

import { EmailCodeScreen } from '@/features/auth/EmailCodeScreen';
import { resendVerificationEmail, verifySignupCode } from '@/services/authService';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  if (!email) return <Redirect href="/login" />;

  return (
    <EmailCodeScreen
      email={email}
      help="No email? Look in your spam folder. If you already have an account with this address, just log in."
      verify={verifySignupCode}
      resend={resendVerificationEmail}
      onVerified={() =>
        router.replace({ pathname: '/login', params: { email, notice: 'email-verified' } })
      }
      onLogIn={() => router.replace({ pathname: '/login', params: { email } })}
    />
  );
}
