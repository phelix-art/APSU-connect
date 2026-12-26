import { Stack } from 'expo-router';

import { SignupProvider } from '@/features/signup/SignupContext';

export default function SignupLayout() {
  return (
    <SignupProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SignupProvider>
  );
}
