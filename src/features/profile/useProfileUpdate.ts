import { useMutation, useQueryClient } from '@tanstack/react-query';

import { MEMBERS_KEY } from '@/features/members/queries';

/** Runs a change to my own profile, then refreshes everywhere it shows. */
export function useProfileUpdate<T>(save: (input: T) => Promise<void>, onSaved?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [MEMBERS_KEY] });
      onSaved?.();
    },
  });
}
