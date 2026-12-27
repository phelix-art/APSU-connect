-- Mentoring sessions. Each one is an hour long, and all times are Ghana time (GMT).

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  mentee_id uuid not null references public.profiles (id) on delete cascade,
  topic text not null check (length(trim(topic)) between 3 and 120),
  scheduled_at timestamptz not null,
  -- "completed" is worked out from the time, so nothing has to run in the background.
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  check (mentor_id <> mentee_id)
);
-- A mentor cannot be booked twice for the same hour.
create unique index sessions_mentor_slot_idx on public.sessions (mentor_id, scheduled_at)
  where status <> 'cancelled';
create index sessions_mentee_idx on public.sessions (mentee_id, scheduled_at);

create table public.session_feedback (
  session_id uuid primary key references public.sessions (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text check (length(comment) <= 1000),
  created_at timestamptz not null default now()
);

alter table public.sessions enable row level security;
alter table public.session_feedback enable row level security;

-- Read only. All changes go through the functions below.
revoke all on public.sessions, public.session_feedback from anon, authenticated;
grant select on public.sessions, public.session_feedback to authenticated;

create policy "Mentor and mentee read their sessions"
  on public.sessions for select to authenticated
  using ((select auth.uid()) in (mentor_id, mentee_id) and (select private.is_active_member()));

create policy "Mentor and mentee read feedback"
  on public.session_feedback for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id));

create function private.session_status(status text, scheduled_at timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when status = 'confirmed' and scheduled_at + interval '1 hour' <= now() then 'completed'
    -- Nobody answered in time.
    when status = 'requested' and scheduled_at <= now() then 'cancelled'
    else status
  end;
$$;
revoke all on function private.session_status(text, timestamptz) from public;

-- The free hours of a mentor in the next three weeks.
create function public.mentor_slots(p_mentor_id uuid)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_active_member();
  return query
  select slot
  from generate_series(0, 21) as days_ahead
  cross join lateral (select (now() at time zone 'UTC')::date + days_ahead as date) d
  join public.availability a on a.profile_id = p_mentor_id and a.day = extract(dow from d.date)
  join public.profiles p on p.id = a.profile_id and p.status = 'active'
  cross join lateral generate_series(
    (d.date + a.start_time) at time zone 'UTC',
    (d.date + a.end_time) at time zone 'UTC' - interval '1 hour',
    interval '1 hour'
  ) as slot
  where slot > now() + interval '1 hour'
    and not exists (
      select 1 from public.sessions s
      where s.mentor_id = p_mentor_id and s.scheduled_at = slot and s.status <> 'cancelled')
  order by slot;
end;
$$;

create function public.book_session(p_mentor_id uuid, p_scheduled_at timestamptz, p_topic text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
  new_id uuid;
begin
  if p_mentor_id not in (select private.connected_ids(me)) then
    raise exception 'Connect with this mentor before you book a session';
  end if;
  if p_scheduled_at not in (select public.mentor_slots(p_mentor_id)) then
    raise exception 'That time is no longer free. Please choose another';
  end if;
  insert into public.sessions (mentor_id, mentee_id, topic, scheduled_at)
  values (p_mentor_id, me, trim(p_topic), p_scheduled_at)
  returning id into new_id;
  return new_id;
exception
  when unique_violation then
    raise exception 'That time is no longer free. Please choose another';
end;
$$;

-- The mentor says yes or no.
create function public.respond_to_session(p_session_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  update public.sessions
  set status = case when p_accept then 'confirmed' else 'cancelled' end
  where id = p_session_id and mentor_id = me and status = 'requested' and scheduled_at > now();
  if not found then
    raise exception 'This request is no longer waiting';
  end if;
end;
$$;

-- Either person can cancel before the session starts.
create function public.cancel_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  update public.sessions set status = 'cancelled'
  where id = p_session_id and me in (mentor_id, mentee_id)
    and status <> 'cancelled' and scheduled_at > now();
  if not found then
    raise exception 'This session can no longer be cancelled';
  end if;
end;
$$;

create function public.give_session_feedback(p_session_id uuid, p_rating integer, p_comment text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  if not exists (
    select 1 from public.sessions s
    where s.id = p_session_id and s.mentee_id = me
      and private.session_status(s.status, s.scheduled_at) = 'completed'
  ) then
    raise exception 'You can give feedback after the session';
  end if;
  insert into public.session_feedback (session_id, rating, comment)
  values (p_session_id, p_rating, nullif(trim(p_comment), ''));
exception
  when unique_violation then
    raise exception 'You already gave feedback for this session';
end;
$$;

create function public.my_sessions()
returns table (
  id uuid,
  topic text,
  scheduled_at timestamptz,
  status text,
  am_mentor boolean,
  person_id uuid,
  person_name text,
  person_photo text,
  rating smallint,
  comment text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  return query
  select s.id, s.topic, s.scheduled_at, private.session_status(s.status, s.scheduled_at),
    s.mentor_id = me, p.id, p.full_name, p.avatar_url, f.rating, f.comment
  from public.sessions s
  join public.profiles p on p.id = case when s.mentor_id = me then s.mentee_id else s.mentor_id end
  left join public.session_feedback f on f.session_id = s.id
  where me in (s.mentor_id, s.mentee_id)
  order by s.scheduled_at;
end;
$$;

revoke all on function
  public.mentor_slots(uuid), public.book_session(uuid, timestamptz, text),
  public.respond_to_session(uuid, boolean), public.cancel_session(uuid),
  public.give_session_feedback(uuid, integer, text), public.my_sessions()
from public, anon;
grant execute on function
  public.mentor_slots(uuid), public.book_session(uuid, timestamptz, text),
  public.respond_to_session(uuid, boolean), public.cancel_session(uuid),
  public.give_session_feedback(uuid, integer, text), public.my_sessions()
to authenticated;

-- The same as before, plus the number of finished sessions.
create or replace function public.get_member(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_active_member();
  return (
    select to_jsonb(card) || jsonb_build_object(
      'bio', p.bio,
      'level', p.level,
      'photos', p.photos,
      'connections_count', (select count(*) from private.connected_ids(p.id)),
      'sessions_count', (
        select count(*) from public.sessions s
        where p.id in (s.mentor_id, s.mentee_id)
          and private.session_status(s.status, s.scheduled_at) = 'completed'
      ),
      'availability', coalesce((
        select jsonb_agg(jsonb_build_object(
          'day', a.day,
          'start_time', to_char(a.start_time, 'HH24:MI'),
          'end_time', to_char(a.end_time, 'HH24:MI')
        ) order by (a.day + 6) % 7)
        from public.availability a where a.profile_id = p.id
      ), '[]'::jsonb),
      'request_message', (
        select c.message from public.connections c
        where c.requester_id = p.id and c.receiver_id = auth.uid() and c.status = 'pending'
      )
    )
    from private.member_cards(array[p_id]) card
    join public.profiles p on p.id = card.id
  );
end;
$$;
