-- Checks access codes and limits how often anyone can guess.

create table public.signup_attempts (
  id bigint generated always as identity primary key,
  email text,
  ip text,
  -- Not a foreign key: a guess at a year group that does not exist is recorded too.
  year_group_id uuid,
  success boolean not null,
  created_at timestamptz not null default now()
);

create index signup_attempts_ip_idx on public.signup_attempts (ip, created_at) where not success;
create index signup_attempts_email_idx on public.signup_attempts (email, created_at) where not success;
create index signup_attempts_group_idx on public.signup_attempts (year_group_id, created_at) where not success;

alter table public.signup_attempts enable row level security;

revoke all on public.signup_attempts from anon, authenticated;
grant select on public.signup_attempts to authenticated;

create policy "Admins read sign-up attempts"
  on public.signup_attempts for select to authenticated
  using ((select private.is_admin()));

-- result is 'ok', 'invalid' or 'rate_limited'.
-- When an email is given and the code is right, ticket allows one sign-up with that email.
create function public.check_year_group_code(
  p_year_group_id uuid,
  p_code text,
  p_ip text,
  p_email text default null
)
returns table (result text, ticket uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
  v_hash text;
  v_ok boolean;
  v_ticket uuid;
begin
  -- One check at a time per year group, so parallel guesses cannot slip past the limits.
  perform pg_advisory_xact_lock(hashtextextended(p_year_group_id::text, 0));

  -- Phones on one mobile network or school wifi can share an IP address, so the
  -- IP limit is not very tight. The year group limit catches a guesser who keeps
  -- changing address.
  if (select count(*) from public.signup_attempts a
      where not a.success and a.ip = p_ip and a.created_at > now() - interval '15 minutes') >= 10
    or (select count(*) from public.signup_attempts a
        where not a.success and a.email = v_email and a.created_at > now() - interval '15 minutes') >= 5
    or (select count(*) from public.signup_attempts a
        where not a.success and a.year_group_id = p_year_group_id and a.created_at > now() - interval '1 hour') >= 100
  then
    return query select 'rate_limited'::text, null::uuid;
    return;
  end if;

  select yg.code_hash into v_hash
  from public.year_groups yg
  where yg.id = p_year_group_id
    and yg.is_active
    and (yg.expires_at is null or yg.expires_at > now())
    and (yg.max_uses is null or yg.uses_count < yg.max_uses);

  v_ok := coalesce(extensions.crypt(private.normalise_code(p_code), v_hash) = v_hash, false);

  insert into public.signup_attempts (email, ip, year_group_id, success)
  values (v_email, p_ip, p_year_group_id, v_ok);

  if not v_ok then
    return query select 'invalid'::text, null::uuid;
    return;
  end if;

  if v_email is not null then
    delete from private.signup_tickets t where t.expires_at < now();
    insert into private.signup_tickets (email, year_group_id)
    values (v_email, p_year_group_id)
    returning token into v_ticket;
  end if;

  return query select 'ok'::text, v_ticket;
end;
$$;

-- Only the Edge Function may call this. The app itself never can.
revoke all on function public.check_year_group_code(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.check_year_group_code(uuid, text, text, text) to service_role;
