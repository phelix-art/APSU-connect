-- Skills, mentoring hours and profile photos.

alter table public.profiles
  add column photos text[] not null default '{}' check (cardinality(photos) <= 4),
  add constraint profiles_bio_length check (length(bio) <= 500),
  add constraint profiles_department_length check (length(department) <= 60),
  add constraint profiles_level_length check (length(level) <= 60);

grant update (photos) on public.profiles to authenticated;

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(name) between 2 and 40)
);

create table public.profile_skills (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  primary key (profile_id, skill_id)
);
create index profile_skills_skill_id_idx on public.profile_skills (skill_id);

-- Hours are Ghana time (GMT). day follows Postgres: 0 is Sunday, 6 is Saturday.
create table public.availability (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  day smallint not null check (day between 0 and 6),
  start_time time not null,
  end_time time not null,
  primary key (profile_id, day),
  check (end_time > start_time)
);

alter table public.skills enable row level security;
alter table public.profile_skills enable row level security;
alter table public.availability enable row level security;

revoke all on public.skills, public.profile_skills, public.availability from anon, authenticated;
grant select on public.skills, public.profile_skills, public.availability to authenticated;
grant insert, update, delete on public.skills to authenticated;

create policy "Active members read skills"
  on public.skills for select to authenticated
  using ((select private.is_active_member()));

create policy "Admins manage skills"
  on public.skills for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Active members read profile skills"
  on public.profile_skills for select to authenticated
  using ((select private.is_active_member()));

create policy "Active members read availability"
  on public.availability for select to authenticated
  using ((select private.is_active_member()));

insert into public.skills (name) values
  ('Accounting'), ('Agriculture'), ('Architecture'), ('AutoCAD'), ('Banking'),
  ('Career coaching'), ('Contracts'), ('CV review'), ('Data analysis'), ('Debate'),
  ('Digital marketing'), ('Entrepreneurship'), ('Event planning'), ('Fashion'), ('Film and media'),
  ('Finance'), ('Football'), ('Graphic design'), ('Health'), ('Human resources'),
  ('Interview preparation'), ('Journalism'), ('Leadership'), ('Marketing'), ('Mentoring'),
  ('Music'), ('Nursing'), ('Photography'), ('Project management'), ('Public speaking'),
  ('Real estate'), ('Research'), ('Scholarships'), ('Software development'), ('Startups'),
  ('Study abroad'), ('Teaching'), ('UI/UX design'), ('Volunteering'), ('Writing');

-- Every function a member can call starts with this.
create function private.require_active_member()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_active_member() then
    raise exception 'Your account is not active' using errcode = '42501';
  end if;
  return (select auth.uid());
end;
$$;
revoke all on function private.require_active_member() from public;

-- Replaces all of the member's skills in one step.
create function public.set_my_skills(skill_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  if cardinality(skill_ids) > 10 then
    raise exception 'Choose up to 10 skills';
  end if;
  delete from public.profile_skills where profile_id = me;
  insert into public.profile_skills (profile_id, skill_id)
  select distinct me, unnest(skill_ids);
end;
$$;

-- Replaces the member's mentoring hours: [{"day": 4, "start_time": "17:00", "end_time": "20:00"}]
create function public.set_my_availability(slots jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  if (select role from public.profiles where id = me) = 'junior' and jsonb_array_length(slots) > 0 then
    raise exception 'Only seniors and alumni can offer mentoring';
  end if;
  delete from public.availability where profile_id = me;
  insert into public.availability (profile_id, day, start_time, end_time)
  select me, slot.day, slot.start_time, slot.end_time
  from jsonb_to_recordset(slots) as slot (day smallint, start_time time, end_time time);
end;
$$;

revoke all on function public.set_my_skills(uuid[]), public.set_my_availability(jsonb) from public, anon;
grant execute on function public.set_my_skills(uuid[]), public.set_my_availability(jsonb) to authenticated;

-- Photos are private: only logged-in active members can open them.
-- Each member can only change files inside the folder named after their own id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Active members view photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (select private.is_active_member()));

create policy "Members add their own photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.is_active_member())
  );

create policy "Members delete their own photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
