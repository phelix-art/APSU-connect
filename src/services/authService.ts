import { FunctionsHttpError, isAuthRetryableFetchError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';

import { supabase } from '@/lib/supabase';

/** An error whose message can be shown to the member as it is. */
export class AuthServiceError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
  }
}

const NETWORK_ERROR = 'Could not reach APSU Connect. Check your internet connection and try again.';
const UNKNOWN_ERROR = 'Something went wrong. Please try again.';

const SIGNUP_ERRORS: Record<string, string> = {
  invalid_code: 'Invalid year group or code',
  rate_limited: 'Too many wrong codes. Please wait a while and try again.',
  weak_password: 'That password is too easy to guess. Please go back and choose another.',
  email_rate_limited: 'Too many verification emails were sent. Please try again later.',
  email_not_allowed: 'We could not send an email to that address. Please go back and check it.',
};

type YearGroupCode = { yearGroupId: string; code: string };

async function callRegisterWithCode<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('register-with-code', { body });
  if (!error) return data as T;

  if (error instanceof FunctionsHttpError) {
    const response = await (error.context as Response).json().catch(() => null);
    const code = typeof response?.error === 'string' ? response.error : 'unknown';
    throw new AuthServiceError(SIGNUP_ERRORS[code] ?? UNKNOWN_ERROR, code);
  }
  throw new AuthServiceError(NETWORK_ERROR, 'network');
}

export async function verifyYearGroupCode(input: YearGroupCode) {
  await callRegisterWithCode({ action: 'verify', ...input });
}

export async function registerWithCode(
  input: YearGroupCode & { fullName: string; email: string; password: string },
) {
  return callRegisterWithCode<{ needsEmailVerification: boolean }>({
    action: 'register',
    ...input,
    acceptedConduct: true,
    redirectTo: Linking.createURL('/login'),
  });
}

export async function logIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return;

  if (isAuthRetryableFetchError(error)) throw new AuthServiceError(NETWORK_ERROR, 'network');
  switch (error.code) {
    case 'invalid_credentials':
      throw new AuthServiceError('Wrong email or password', error.code);
    case 'email_not_confirmed':
      throw new AuthServiceError(
        'Please verify your email first. Open the link we sent you, then log in.',
        error.code,
      );
    case 'over_request_rate_limit':
      throw new AuthServiceError('Too many tries. Please wait a few minutes.', error.code);
    default:
      throw new AuthServiceError(UNKNOWN_ERROR, error.code ?? 'unknown');
  }
}

export async function resendVerificationEmail(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: Linking.createURL('/login') },
  });
  if (!error) return;

  if (isAuthRetryableFetchError(error)) throw new AuthServiceError(NETWORK_ERROR, 'network');
  if (error.status === 429) {
    throw new AuthServiceError('Please wait a little before asking for another email.', 'rate_limited');
  }
  throw new AuthServiceError('Could not send the email. Please try again.', error.code ?? 'unknown');
}

export async function logOut() {
  // "local" logs out this phone only, and works without internet.
  await supabase.auth.signOut({ scope: 'local' });
}
