import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthContext';
import {
  getAttendees,
  getEvent,
  getEvents,
  setGoing,
  type EventCard,
  type EventList,
} from '@/services/eventService';

const EVENTS_KEY = 'events';

export function useEvents(list: EventList) {
  return useQuery({ queryKey: [EVENTS_KEY, list], queryFn: () => getEvents(list) });
}

export function useEvent(id: string) {
  return useQuery({ queryKey: [EVENTS_KEY, 'detail', id], queryFn: () => getEvent(id) });
}

export function useAttendees(eventId: string) {
  return useQuery({
    queryKey: [EVENTS_KEY, 'attendees', eventId],
    queryFn: () => getAttendees(eventId),
  });
}

/** Any change to an event: refreshes every list that shows it. */
export function useEventChange<T>(change: (input: T) => Promise<void>, onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => onDone?.(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [EVENTS_KEY] }),
  });
}

export function useRsvp(event: EventCard) {
  const { session } = useAuth();
  return useEventChange((going: boolean) => setGoing(event.id, session?.user.id ?? '', going));
}
