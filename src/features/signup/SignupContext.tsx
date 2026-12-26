import { createContext, use, useState, type PropsWithChildren } from 'react';

import type { AccountForm } from '@/features/auth/schemas';
import type { YearGroup } from '@/services/yearGroupService';

type VerifiedCode = { yearGroup: YearGroup; code: string };

type SignupState = {
  verifiedCode: VerifiedCode | null;
  setVerifiedCode: (value: VerifiedCode) => void;
  account: AccountForm | null;
  setAccount: (value: AccountForm) => void;
};

const SignupContext = createContext<SignupState | null>(null);

/** Holds the answers from each sign-up step. They are forgotten when sign-up closes. */
export function SignupProvider({ children }: PropsWithChildren) {
  const [verifiedCode, setVerifiedCode] = useState<VerifiedCode | null>(null);
  const [account, setAccount] = useState<AccountForm | null>(null);

  return (
    <SignupContext value={{ verifiedCode, setVerifiedCode, account, setAccount }}>
      {children}
    </SignupContext>
  );
}

export function useSignup() {
  const signup = use(SignupContext);
  if (!signup) throw new Error('useSignup must be used inside SignupProvider');
  return signup;
}
