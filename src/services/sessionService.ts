import { supabase } from '@/lib/supabase';

export type MentoringSession = {
  id: string;
  topic: string;
  scheduled_at: string;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
  am_mentor: boolean;
  person_id: string;
  person_name: string;
  person_photo: string | null;
  rating: number | null;
  comment: string | null;
};

export async function getMySessions(): Promise<MentoringSession[]> {
  const { data, error } = await supabase.rpc('my_sessions');
  if (error) throw error;
  return data;
}

/** The mentor's free hours in the next three weeks, as times. */
export async function getMentorSlots(mentorId: string): Promise<string[]> {
  const { data, error } = await supabase.rpc('mentor_slots', { p_mentor_id: mentorId });
  if (error) throw error;
  return data;
}

export async function bookSession(input: { mentorId: string; slot: string; topic: string }) {
  const { error } = await supabase.rpc('book_session', {
    p_mentor_id: input.mentorId,
    p_scheduled_at: input.slot,
    p_topic: input.topic,
  });
  if (error) throw error;
}

export async function respondToSession(id: string, accept: boolean) {
  const { error } = await supabase.rpc('respond_to_session', {
    p_session_id: id,
    p_accept: accept,
  });
  if (error) throw error;
}

export async function cancelSession(id: string) {
  const { error } = await supabase.rpc('cancel_session', { p_session_id: id });
  if (error) throw error;
}

export async function giveFeedback(input: { id: string; rating: number; comment: string }) {
  const { error } = await supabase.rpc('give_session_feedback', {
    p_session_id: input.id,
    p_rating: input.rating,
    p_comment: input.comment,
  });
  if (error) throw error;
}
