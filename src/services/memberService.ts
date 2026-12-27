import { supabase } from '@/lib/supabase';

export type Connection = 'none' | 'sent' | 'received' | 'connected' | 'declined';

export type MemberCard = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: 'junior' | 'senior' | 'alumni' | 'admin';
  year_group: string;
  graduation_year: number;
  department: string | null;
  skills: string[];
  can_mentor: boolean;
  connection: Connection;
  mutual_count: number;
};

export type AvailabilitySlot = { day: number; start_time: string; end_time: string };

export type Member = MemberCard & {
  bio: string | null;
  level: string | null;
  photos: string[];
  connections_count: number;
  sessions_count: number;
  availability: AvailabilitySlot[];
  request_message: string | null;
};

type FilterOption = { id: string; name: string };
export type DiscoverFilters = Record<'year_groups' | 'departments' | 'skills', FilterOption[]>;
export type MemberSearch = {
  query: string;
  yearGroupId: string;
  department: string;
  skillId: string;
};

export const PAGE_SIZE = 20;

export async function searchMembers(search: MemberSearch, offset: number): Promise<MemberCard[]> {
  const { data, error } = await supabase.rpc('search_members', {
    p_query: search.query,
    p_year_group_id: search.yearGroupId || null,
    p_department: search.department || null,
    p_skill_id: search.skillId || null,
    p_limit: PAGE_SIZE,
    p_offset: offset,
  });
  if (error) throw error;
  return data;
}

export async function getDiscoverFilters(): Promise<DiscoverFilters> {
  const { data, error } = await supabase.rpc('discover_filters');
  if (error) throw error;
  return data;
}

export async function getSuggestedMembers(): Promise<MemberCard[]> {
  const { data, error } = await supabase.rpc('suggested_members');
  if (error) throw error;
  return data;
}

/** Null when the member does not exist or is no longer active. */
export async function getMember(id: string): Promise<Member | null> {
  const { data, error } = await supabase.rpc('get_member', { p_id: id });
  if (error) throw error;
  return data;
}
