import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MEMBERS_KEY } from '@/features/members/queries';
import { getMentorSlots, getMySessions } from '@/services/sessionService';

const SESSIONS_KEY = 'sessions';

export function useMySessions() {
  return useQuery({ queryKey: [SESSIONS_KEY], queryFn: getMySessions });
}

export function useMentorSlots(mentorId: string) {
  return useQuery({
    queryKey: [SESSIONS_KEY, 'slots', mentorId],
    queryFn: () => getMentorSlots(mentorId),
  });
}

/** Any change to a session. Also refreshes profiles, which show how many sessions people had. */
export function useSessionChange<T>(change: (input: T) => Promise<void>, onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => onDone?.(),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [SESSIONS_KEY] }),
        queryClient.invalidateQueries({ queryKey: [MEMBERS_KEY, 'detail'] }),
      ]),
  });
}
