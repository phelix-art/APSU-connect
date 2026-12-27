import { supabase } from '@/lib/supabase';
import type { MemberCard } from '@/services/memberService';
import { deletePhoto, uploadPhoto, type PickedPhoto } from '@/services/photoService';

export type EventCard = {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  starts_at: string;
  image_url: string | null;
  going_count: number;
  am_going: boolean;
};

export type EventDetails = Pick<
  EventCard,
  'title' | 'category' | 'description' | 'location' | 'starts_at'
>;

export type EventList = 'upcoming' | 'past';

export async function getEvents(list: EventList): Promise<EventCard[]> {
  // An event stays under "upcoming" for a few hours after it starts.
  const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
  const events = supabase.from('event_cards').select('*');
  const { data, error } =
    list === 'upcoming'
      ? await events.gte('starts_at', cutoff).order('starts_at').limit(100)
      : await events.lt('starts_at', cutoff).order('starts_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data;
}

/** Null when the event was deleted. */
export async function getEvent(id: string): Promise<EventCard | null> {
  const { data, error } = await supabase
    .from('event_cards')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getAttendees(eventId: string): Promise<MemberCard[]> {
  const { data, error } = await supabase.rpc('event_attendees', { p_event_id: eventId });
  if (error) throw error;
  return data;
}

export async function setGoing(eventId: string, userId: string, going: boolean) {
  const { error } = going
    ? await supabase.from('event_rsvps').insert({ event_id: eventId })
    : await supabase
        .from('event_rsvps')
        .delete()
        .eq('event_id', eventId)
        .eq('profile_id', userId);
  // 23505: this member had already said yes, for example on another phone.
  if (error && error.code !== '23505') throw error;
}

const uploadEventPhoto = (photo: PickedPhoto) => uploadPhoto('event-images', 'events', photo);

export async function createEvent(details: EventDetails, photo: PickedPhoto | null) {
  const imageUrl = photo ? await uploadEventPhoto(photo) : null;
  const { error } = await supabase.from('events').insert({ ...details, image_url: imageUrl });
  if (error) throw error;
}

/** Without a new photo, the event keeps the one it has. */
export async function updateEvent(event: EventCard, details: EventDetails, photo: PickedPhoto | null) {
  const imageUrl = photo ? await uploadEventPhoto(photo) : event.image_url;
  const { error } = await supabase
    .from('events')
    .update({ ...details, image_url: imageUrl })
    .eq('id', event.id)
    .select('id')
    .single();
  if (error) throw error;
  if (photo && event.image_url) await deletePhoto('event-images', event.image_url);
}

export async function deleteEvent(event: EventCard) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', event.id)
    .select('id')
    .single();
  if (error) throw error;
  if (event.image_url) await deletePhoto('event-images', event.image_url);
}
