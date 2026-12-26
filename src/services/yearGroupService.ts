import { supabase } from '@/lib/supabase';

export type YearGroup = { id: string; name: string };

export async function listYearGroups(): Promise<YearGroup[]> {
  const { data, error } = await supabase.rpc('list_year_groups');
  if (error) throw error;
  return data;
}
