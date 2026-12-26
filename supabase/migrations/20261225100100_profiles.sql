-- Member profiles, and the rule that an account can only be created with a
-- sign-up ticket. Tickets are issued by the register-with-code function after it
-- has checked the access code, so calling Supabase Auth directly does not work.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (length(full_name) between 2 and 100),
  role text not null check (role in ('junior', 'senior', 'alumni', 'admin')),
  year_group_id uuid not null references public.year_groups (id),
  department text,
  level text,
  bio text,
  avatar_url text,
  status text not null default 'active' check (status in ('active', 'suspended', 'pending')),
  created_at timestamptz not null default now()
);

create index profiles_year_group_id_idx on public.profiles (year_group_id);
create index profiles_department_idx on public.profiles (department);
create index profiles_role_idx on public.profiles (role);

-- "security definer" lets these read profiles without triggering the policies
-- below, which would otherwise call themselves forever.
create function private.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and status = 'active'
  );
$$;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and status = 'active' and role = 'admin'
  );
$$;

revoke all on function private.is_active_member(), private.is_admin() from public;
grant execute on function private.is_active_member(), private.is_admin() to authenticated;

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- A member cannot change role, status or year_group_id: they are not listed here.
grant update (full_name, department, level, bio, avatar_url) on public.profiles to authenticated;

create policy "Members read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Active members read all profiles"
  on public.profiles for select to authenticated
  using ((select private.is_active_member()));

create policy "Active members edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select private.is_active_member()))
  with check (id = (select auth.uid()));

create policy "Admins read year groups"
  on public.year_groups for select to authenticated
  using ((select private.is_admin()));

-- Change the two numbers here to move the junior / senior / alumni boundaries.
create function private.role_for_graduation_year(graduation_year integer)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when extract(year from now()) - graduation_year <= 5 then 'junior'
    when extract(year from now()) - graduation_year <= 15 then 'senior'
    else 'alumni'
  end;
$$;

create table private.signup_tickets (
  token uuid primary key default gen_random_uuid(),
  email text not null,
  year_group_id uuid not null references public.year_groups (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '5 minutes'
);

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ticket_group_id uuid;
  year_group public.year_groups;
begin
  delete from private.signup_tickets
  where token = (new.raw_user_meta_data ->> 'signup_ticket')::uuid
    and email = lower(new.email)
    and expires_at > now()
  returning year_group_id into ticket_group_id;

  if ticket_group_id is null then
    raise exception 'Sign-up needs a valid year group code';
  end if;

  -- The row lock stops two people from both taking the last use of a code.
  select * into year_group
  from public.year_groups
  where id = ticket_group_id
  for update;

  if year_group.max_uses is not null and year_group.uses_count >= year_group.max_uses then
    raise exception 'This year group code has been used up';
  end if;

  update public.year_groups set uses_count = uses_count + 1 where id = year_group.id;

  insert into public.profiles (id, full_name, role, year_group_id)
  values (
    new.id,
    trim(new.raw_user_meta_data ->> 'full_name'),
    private.role_for_graduation_year(year_group.graduation_year),
    year_group.id
  );

  return new;
end;
$$;

revoke all on function private.role_for_graduation_year(integer), private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
