import { Tinos_700Bold } from '@expo-google-fonts/tinos/700Bold';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { KeyboardProvider, useResizeMode } from 'react-native-keyboard-controller';

import { AuthProvider, useAuth } from '@/features/auth/AuthContext';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// Coming back to the app refreshes what is on screen. Browsers do this by themselves.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
}

export default function RootLayout() {
  // Stops Android from also sliding the whole screen up when the keyboard opens.
  useResizeMode();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <KeyboardProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </KeyboardProvider>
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
