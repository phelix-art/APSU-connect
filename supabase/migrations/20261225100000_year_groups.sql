-- Year groups and their access codes.
-- Codes are stored as bcrypt hashes. Nobody can read a code back, not even an admin.

create extension if not exists pgcrypto with schema extensions;

-- Helper functions live here. This schema is not reachable from the app.
create schema if not exists private;
grant usage on schema private to authenticated;

create table public.year_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  graduation_year integer not null check (graduation_year between 1930 and 2100),
  code_hash text not null,
  is_active boolean not null default true,
  expires_at timestamptz,
  max_uses integer check (max_uses > 0),
  uses_count integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.year_groups enable row level security;

revoke all on public.year_groups from anon, authenticated;
-- Every column except code_hash. The admin-only row policy is in the next file.
grant select (id, name, graduation_year, is_active, expires_at, max_uses, uses_count, created_by, created_at)
  on public.year_groups to authenticated;

-- What the sign-up dropdown shows: names only, and only groups that are open.
create function public.list_year_groups()
returns table (id uuid, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select yg.id, yg.name
  from public.year_groups yg
  where yg.is_active
    and (yg.expires_at is null or yg.expires_at > now())
  order by yg.graduation_year desc, yg.name;
$$;

revoke all on function public.list_year_groups() from public;
grant execute on function public.list_year_groups() to anon, authenticated;

-- "apsu-7kq4 mw2p" and "APSU-7KQ4-MW2P" count as the same code.
create function private.normalise_code(code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select upper(regexp_replace(coalesce(code, ''), '[^a-zA-Z0-9]', '', 'g'));
$$;

create function private.hash_code(code text)
returns text
language plpgsql
set search_path = ''
as $$
begin
  if length(private.normalise_code(code)) < 8 then
    raise exception 'The access code needs at least 8 letters and numbers';
  end if;
  return extensions.crypt(private.normalise_code(code), extensions.gen_salt('bf', 10));
end;
$$;

-- Run these two from the SQL editor until the admin screens are built:
--   select private.create_year_group('Class of 2018', 2018, 'your-code');
--   select private.rotate_year_group_code('Class of 2018', 'your-new-code');
create function private.create_year_group(
  group_name text,
  graduation_year integer,
  code text,
  expires_at timestamptz default null,
  max_uses integer default null
)
returns uuid
language sql
set search_path = ''
as $$
  insert into public.year_groups (name, graduation_year, code_hash, expires_at, max_uses)
  values (group_name, graduation_year, private.hash_code(code), expires_at, max_uses)
  returning id;
$$;

create function private.rotate_year_group_code(group_name text, new_code text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.year_groups
  set code_hash = private.hash_code(new_code)
  where name = group_name;

  if not found then
    raise exception 'No year group is called "%"', group_name;
  end if;
end;
$$;

revoke all on all functions in schema private from public;
