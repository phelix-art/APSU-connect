import { supabase } from '@/lib/supabase';
import type { AvailabilitySlot } from '@/services/memberService';

export type AccountStatus = 'active' | 'suspended' | 'pending';

export async function getAccountStatus(userId: string): Promise<AccountStatus> {
  const { data, error } = await supabase
    .from('profiles')
    .select('status')
    .eq('id', userId)
    .single<{ status: AccountStatus }>();
  if (error) throw error;
  return data.status;
}

export type ProfileChanges = Partial<{
  full_name: string;
  department: string | null;
  level: string | null;
  bio: string | null;
  avatar_url: string | null;
  photos: string[];
}>;

export async function updateProfile(userId: string, changes: ProfileChanges) {
  // Asking for the row back turns "nothing was allowed to change" into an error.
  const { error } = await supabase.from('profiles').update(changes).eq('id', userId).select('id').single();
  if (error) throw error;
}

export type Skill = { id: string; name: string };

export async function listSkills(): Promise<Skill[]> {
  const { data, error } = await supabase.from('skills').select('id, name').order('name');
  if (error) throw error;
  return data;
}

export async function saveMySkills(skillIds: string[]) {
  const { error } = await supabase.rpc('set_my_skills', { skill_ids: skillIds });
  if (error) throw error;
}

export async function saveMyAvailability(slots: AvailabilitySlot[]) {
  const { error } = await supabase.rpc('set_my_availability', { slots });
  if (error) throw error;
}
