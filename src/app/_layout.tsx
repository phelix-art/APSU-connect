import { Tinos_700Bold } from '@expo-google-fonts/tinos/700Bold';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/features/auth/AuthContext';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootNavigator() {
  const { session, isLoading } = useAuth();
  const [fontsLoaded, fontError] = useFonts({ Tinos_700Bold });
  // If the font fails to load, carry on with the phone's own font.
  const isReady = !isLoading && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  // Logging in or out flips these guards, which moves the person to the right side.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!session} redirectTo="(member)">
        <Stack.Screen name="(public)" />
      </Stack.Protected>
      <Stack.Protected guard={!!session} redirectTo="(public)">
        <Stack.Screen name="(member)" />
      </Stack.Protected>
    </Stack>
  );
}
