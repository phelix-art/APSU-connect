import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { DateField } from '@/components/ui/DateField';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { usePhotoSource } from '@/hooks/usePhotoSource';
import { errorMessage } from '@/services/errors';
import type { EventCard, EventDetails } from '@/services/eventService';
import { pickPhoto, type PickedPhoto } from '@/services/photoService';
import { colors } from '@/theme';
import { ghanaTime } from '@/utils/dates';

const CATEGORIES = [
  'Reunion', 'Career', 'Fundraising', 'Sports', 'Social', 'Meeting', 'Workshop', 'Other',
].map((name) => ({ id: name, name }));

// Every half hour from 6:00 AM to 11:30 PM.
const TIMES = Array.from({ length: 36 }, (_, index) => {
  const hour = 6 + Math.floor(index / 2);
  const id = `${String(hour).padStart(2, '0')}:${index % 2 ? '30' : '00'}`;
  return { id, name: ghanaTime(`2000-01-01T${id}:00Z`) };
});

const toIso = (form: { date: string; time: string }) => `${form.date}T${form.time}:00Z`;

const eventSchema = z
  .object({
    title: z.string().trim().min(3, 'Give the event a title').max(120, 'That title is too long'),
    category: z.string().min(1, 'Choose a type'),
    date: z.string().min(1, 'Choose a date'),
    time: z.string().min(1, 'Choose a time'),
    location: z.string().trim().min(2, 'Say where it is').max(200, 'That location is too long'),
    description: z.string().trim().max(3000, 'Keep it under 3000 characters'),
  })
  .refine((form) => new Date(toIso(form)) > new Date(), {
    path: ['time'],
    message: 'This time has passed',
  });
type EventFormValues = z.infer<typeof eventSchema>;

type Props = {
  screenTitle: string;
  submitLabel: string;
  event?: EventCard;
  isSaving: boolean;
  error: unknown;
  onSubmit: (details: EventDetails, photo: PickedPhoto | null) => void;
};

export function EventForm({ screenTitle, submitLabel, event, isSaving, error, onSubmit }: Props) {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const currentPhoto = usePhotoSource(event?.image_url ?? null, 'event-images');
  const { control, handleSubmit } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title ?? '',
      category: event?.category ?? '',
      date: event ? new Date(event.starts_at).toISOString().slice(0, 10) : '',
      time: event ? new Date(event.starts_at).toISOString().slice(11, 16) : '',
      location: event?.location ?? '',
      description: event?.description ?? '',
    },
  });
  const submit = handleSubmit(({ date, time, ...details }) =>
    onSubmit({ ...details, starts_at: toIso({ date, time }) }, photo),
  );

  return (
    <FormScreen
      title={screenTitle}
      footer={
        <>
          {!!error && <ErrorMessage>{errorMessage(error)}</ErrorMessage>}
          <Button title={submitLabel} loading={isSaving} onPress={() => submit()} />
        </>
      }>
      <Controller
        control={control}
        name="title"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Title"
            placeholder="Annual Reunion Dinner"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="category"
        render={({ field, fieldState }) => (
          <SelectField
            label="Type"
            placeholder="Choose one"
            options={CATEGORIES}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <View style={styles.row}>
        <View style={styles.date}>
          <Controller
            control={control}
            name="date"
            render={({ field, fieldState }) => (
              <DateField
                label="Date"
                placeholder="Choose"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </View>
        <View style={styles.time}>
          <Controller
            control={control}
            name="time"
            render={({ field, fieldState }) => (
              <SelectField
                label="Time (Ghana)"
                placeholder="Choose"
                options={TIMES}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </View>
      </View>
      <Controller
        control={control}
        name="location"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Location"
            placeholder="St Augustine’s Hall, Accra"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Description"
            placeholder="What should members know?"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            multiline
          />
        )}
      />
      <View style={styles.photoField}>
        <Text style={styles.label}>Photo</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose event photo"
          onPress={async () => {
            const picked = await pickPhoto([16, 9]);
            if (picked) setPhoto(picked);
          }}
          style={styles.photo}>
          {photo || currentPhoto ? (
            <Image
              source={photo ? { uri: photo.uri } : currentPhoto}
              contentFit="cover"
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <Text style={styles.photoText}>Add event photo</Text>
          )}
        </Pressable>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  date: { flex: 4, minWidth: 0 },
  time: { flex: 3, minWidth: 0 },
  photoField: { gap: 8 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  photo: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: colors.tint,
  },
  photoText: { color: colors.heading, fontSize: 15 },
});
