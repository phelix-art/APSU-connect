import { useLocalSearchParams, useRouter } from 'expo-router';

import { FormScreen } from '@/components/layout/FormScreen';
import { QueryState } from '@/components/ui/QueryState';
import { EventForm } from '@/features/events/EventForm';
import { useEvent, useEventChange } from '@/features/events/queries';
import { updateEvent, type EventCard, type EventDetails } from '@/services/eventService';
import type { PickedPhoto } from '@/services/photoService';

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = useEvent(id);

  if (event.data) return <EditEventForm event={event.data} />;
  return (
    <FormScreen title="Edit event">
      <QueryState query={event} empty="This event was removed." />
    </FormScreen>
  );
}

function EditEventForm({ event }: { event: EventCard }) {
  const router = useRouter();
  const update = useEventChange(
    (input: { details: EventDetails; photo: PickedPhoto | null }) =>
      updateEvent(event, input.details, input.photo),
    () => router.back(),
  );

  return (
    <EventForm
      screenTitle="Edit event"
      submitLabel="Save changes"
      event={event}
      isSaving={update.isPending}
      error={update.error}
      onSubmit={(details, photo) => update.mutate({ details, photo })}
    />
  );
}
