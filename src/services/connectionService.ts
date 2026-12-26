import { supabase } from '@/lib/supabase';
import type { MemberCard } from '@/services/memberService';

export type NetworkList = 'connections' | 'requests' | 'sent';

export async function getNetwork(list: NetworkList): Promise<MemberCard[]> {
  const { data, error } = await supabase.rpc('my_network', { p_list: list });
  if (error) throw error;
  return data;
}

export async function sendRequest(personId: string, message?: string) {
  const { error } = await supabase.rpc('send_connection_request', {
    p_receiver_id: personId,
    p_message: message ?? null,
  });
  if (error) throw error;
}

export async function respondToRequest(personId: string, accept: boolean) {
  const { error } = await supabase.rpc('respond_to_request', {
    p_requester_id: personId,
    p_accept: accept,
  });
  if (error) throw error;
}

/** Cancels a request I sent, or ends a connection. */
export async function removeConnection(personId: string) {
  const { error } = await supabase.rpc('remove_connection', { p_person_id: personId });
  if (error) throw error;
}
