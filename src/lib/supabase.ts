import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { authStorage } from '@/lib/storage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    'Supabase is not set up. Copy .env.example to .env.local, fill in both values, then restart with "npx expo start --clear".',
  );
}

export const supabase = createClient(url, publishableKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * A separate connection for checking an emailed code. A right code logs in whoever
 * uses it, and this keeps that login out of the app until they log in themselves.
 */
export function createCodeClient() {
  return createClient(url!, publishableKey!, {
    auth: {
      storageKey: 'emailed-code',
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

// Keep the login fresh while the app is open, and stop when it is in the background.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
