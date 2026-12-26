import { supabase } from '@/lib/supabase';

export type Profile = {
  id: string;
  full_name: string;
  role: 'junior' | 'senior' | 'alumni' | 'admin';
  status: 'active' | 'suspended' | 'pending';
};

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, status')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}
