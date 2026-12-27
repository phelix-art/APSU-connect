import { supabase } from '@/lib/supabase';

export type Conversation = {
  id: string;
  type: 'direct' | 'group';
  title: string;
  subtitle: string | null;
  photo: string | null;
  person_id: string | null;
  can_write: boolean;
  last_message: string | null;
  last_sender: string | null;
  last_message_at: string | null;
  unread_count: number;
};

export type Message = {
  id: string;
  body: string;
  created_at: string;
  sender_id: string | null;
  sender: { full_name: string } | null;
};

export const MESSAGES_PER_PAGE = 30;

export async function getConversations(): Promise<Conversation[]> {
  const { data, error } = await supabase.rpc('my_conversations');
  if (error) throw error;
  return data;
}

/** Null when the chat does not exist or I am not in it. */
export async function getConversation(id: string): Promise<Conversation | null> {
  const { data, error } = await supabase.rpc('my_conversations', { p_conversation_id: id });
  if (error) throw error;
  return data[0] ?? null;
}

/** Newest first. Pass the time of the oldest message on screen to get the ones before it. */
export async function getMessages(conversationId: string, before: string | null) {
  let query = supabase
    .from('messages')
    .select('id, body, created_at, sender_id, sender:profiles(full_name)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(MESSAGES_PER_PAGE);
  if (before) query = query.lt('created_at', before);
  const { data, error } = await query.overrideTypes<Message[], { merge: false }>();
  if (error) throw error;
  return data;
}

export async function sendMessage(conversationId: string, senderId: string, body: string) {
  const { error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, body });
  if (error) throw error;
}

/** Finds or starts the chat with one of my connections and returns its id. */
export async function openConversation(personId: string): Promise<string> {
  const { data, error } = await supabase.rpc('open_conversation', { p_person_id: personId });
  if (error) throw error;
  return data;
}

export async function markConversationRead(id: string) {
  const { error } = await supabase.rpc('mark_conversation_read', { p_conversation_id: id });
  if (error) throw error;
}
