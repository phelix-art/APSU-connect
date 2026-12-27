import { useRouter } from 'expo-router';

import { EventForm } from '@/features/events/EventForm';
import { useEventChange } from '@/features/events/queries';
import { createEvent, type EventDetails } from '@/services/eventService';
import type { PickedPhoto } from '@/services/photoService';

export default function NewEventScreen() {
  const router = useRouter();
  const create = useEventChange(
    (input: { details: EventDetails; photo: PickedPhoto | null }) =>
      createEvent(input.details, input.photo),
    () => router.back(),
  );

  return (
    <EventForm
      screenTitle="New event"
      submitLabel="Post event"
      isSaving={create.isPending}
      error={create.error}
      onSubmit={(details, photo) => create.mutate({ details, photo })}
    />
  );
}
