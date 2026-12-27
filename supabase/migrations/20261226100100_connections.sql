-- Connection requests, and the lists the app shows of other members.

create table public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  message text check (length(message) <= 300),
  created_at timestamptz not null default now(),
  check (requester_id <> receiver_id)
);

-- One row per two people, whoever asked first.
create unique index connections_pair_idx on public.connections
  (least(requester_id, receiver_id), greatest(requester_id, receiver_id));
create index connections_requester_idx on public.connections (requester_id, status);
create index connections_receiver_idx on public.connections (receiver_id, status);

alter table public.connections enable row level security;

-- Members can read their own rows. All changes go through the functions below.
revoke all on public.connections from anon, authenticated;
grant select on public.connections to authenticated;

create policy "Members read their own connections"
  on public.connections for select to authenticated
  using ((select auth.uid()) in (requester_id, receiver_id) and (select private.is_active_member()));

create function private.connected_ids(person uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case when c.requester_id = person then c.receiver_id else c.requester_id end
  from public.connections c
  join public.profiles p
    on p.id = case when c.requester_id = person then c.receiver_id else c.requester_id end
  where person in (c.requester_id, c.receiver_id)
    and c.status = 'accepted'
    and p.status = 'active';
$$;

-- What a member sees of another member in any list.
-- connection: none, sent, received, connected, declined (they declined me).
create type public.member_card as (
  id uuid,
  full_name text,
  avatar_url text,
  role text,
  year_group text,
  graduation_year integer,
  department text,
  skills text[],
  can_mentor boolean,
  connection text,
  mutual_count integer
);

-- Builds the cards for a list of ids and keeps the order of the list.
create function private.member_cards(ids uuid[])
returns setof public.member_card
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.full_name,
    p.avatar_url,
    p.role,
    yg.name,
    yg.graduation_year,
    p.department,
    array(
      select s.name from public.profile_skills ps join public.skills s on s.id = ps.skill_id
      where ps.profile_id = p.id order by s.name
    ),
    exists (select 1 from public.availability a where a.profile_id = p.id),
    case
      when c.id is null then 'none'
      when c.status = 'accepted' then 'connected'
      when c.status = 'pending' and c.requester_id = auth.uid() then 'sent'
      when c.status = 'pending' then 'received'
      when c.requester_id = auth.uid() then 'declined'
      else 'none'
    end,
    (
      select count(*)::integer from private.connected_ids(p.id) theirs
      where theirs in (select private.connected_ids(auth.uid()))
    )
  from unnest(ids) with ordinality as wanted (id, position)
  join public.profiles p on p.id = wanted.id and p.status = 'active'
  join public.year_groups yg on yg.id = p.year_group_id
  left join public.connections c
    on least(c.requester_id, c.receiver_id) = least(p.id, auth.uid())
    and greatest(c.requester_id, c.receiver_id) = greatest(p.id, auth.uid())
  order by wanted.position;
$$;

revoke all on function private.connected_ids(uuid), private.member_cards(uuid[]) from public;

-- Discover. Every word typed has to match the name, department, year group or a skill.
create function public.search_members(
  p_query text default '',
  p_year_group_id uuid default null,
  p_department text default null,
  p_skill_id uuid default null,
  p_limit integer default 20,
  p_offset integer default 0
)
returns setof public.member_card
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  return query
  select * from private.member_cards(array(
    select p.id
    from public.profiles p
    join public.year_groups yg on yg.id = p.year_group_id
    where p.status = 'active'
      and p.id <> me
      and (p_year_group_id is null or p.year_group_id = p_year_group_id)
      and (p_department is null or p.department = p_department)
      and (p_skill_id is null or exists (
        select 1 from public.profile_skills ps where ps.profile_id = p.id and ps.skill_id = p_skill_id))
      and not exists (
        select 1
        from regexp_split_to_table(lower(trim(coalesce(p_query, ''))), '\s+') as word
        where word <> '' and strpos(
          lower(concat_ws(' ', p.full_name, p.department, yg.name, (
            select string_agg(s.name, ' ') from public.profile_skills ps
            join public.skills s on s.id = ps.skill_id where ps.profile_id = p.id
          ))), word) = 0
      )
    order by p.full_name, p.id
    limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
  ));
end;
$$;

-- People you may know: shared department, skills, year group and friends in common.
create function public.suggested_members(p_limit integer default 10)
returns setof public.member_card
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
  my_profile public.profiles;
begin
  select * into my_profile from public.profiles where id = me;
  return query
  select * from private.member_cards(array(
    select p.id
    from public.profiles p
    where p.status = 'active'
      and p.id <> me
      and not exists (
        select 1 from public.connections c
        where least(c.requester_id, c.receiver_id) = least(p.id, me)
          and greatest(c.requester_id, c.receiver_id) = greatest(p.id, me))
    order by
      (case when p.department = my_profile.department then 3 else 0 end)
      + (case when p.year_group_id = my_profile.year_group_id then 2 else 0 end)
      + 2 * (select count(*) from public.profile_skills theirs
             join public.profile_skills mine on mine.skill_id = theirs.skill_id and mine.profile_id = me
             where theirs.profile_id = p.id)
      + (select count(*) from public.connections c
         where c.status = 'accepted' and p.id in (c.requester_id, c.receiver_id)
           and (case when c.requester_id = p.id then c.receiver_id else c.requester_id end)
             in (select private.connected_ids(me))) desc,
      p.created_at desc
    limit least(greatest(p_limit, 1), 50)
  ));
end;
$$;

-- My Network. p_list: connections, requests (sent to me) or sent (by me).
create function public.my_network(p_list text)
returns setof public.member_card
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  return query
  select * from private.member_cards(array(
    select case when c.requester_id = me then c.receiver_id else c.requester_id end
    from public.connections c
    join public.profiles p
      on p.id = case when c.requester_id = me then c.receiver_id else c.requester_id end
    where (p_list = 'connections' and c.status = 'accepted' and me in (c.requester_id, c.receiver_id))
       or (p_list = 'requests' and c.status = 'pending' and c.receiver_id = me)
       or (p_list = 'sent' and c.status = 'pending' and c.requester_id = me)
    order by case when p_list = 'connections' then p.full_name end, c.created_at desc
  ));
end;
$$;

-- Everything on one person's profile page. Returns nothing when the person is not active.
create function public.get_member(p_id uuid)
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

-- What the Discover filters offer: only choices that would find someone.
create function public.discover_filters()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_active_member();
  return jsonb_build_object(
    'year_groups', coalesce((
      select jsonb_agg(jsonb_build_object('id', yg.id, 'name', yg.name) order by yg.graduation_year desc, yg.name)
      from public.year_groups yg
      where exists (select 1 from public.profiles p where p.year_group_id = yg.id and p.status = 'active')
    ), '[]'::jsonb),
    'departments', coalesce((
      select jsonb_agg(jsonb_build_object('id', d.department, 'name', d.department) order by d.department)
      from (select distinct department from public.profiles
            where status = 'active' and department is not null) d
    ), '[]'::jsonb),
    'skills', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
      from public.skills s
      where exists (select 1 from public.profile_skills ps join public.profiles p on p.id = ps.profile_id
                    where ps.skill_id = s.id and p.status = 'active')
    ), '[]'::jsonb)
  );
end;
$$;

-- Ask to connect. If they already asked me, this accepts their request instead.
create function public.send_connection_request(p_receiver_id uuid, p_message text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
  existing public.connections;
begin
  if p_receiver_id = me then
    raise exception 'You cannot connect with yourself';
  end if;
  if not exists (select 1 from public.profiles where id = p_receiver_id and status = 'active') then
    raise exception 'This member is not available';
  end if;

  insert into public.connections (requester_id, receiver_id, message)
  values (me, p_receiver_id, nullif(trim(p_message), ''))
  on conflict do nothing;
  if found then
    return 'sent';
  end if;

  select * into existing from public.connections
  where least(requester_id, receiver_id) = least(me, p_receiver_id)
    and greatest(requester_id, receiver_id) = greatest(me, p_receiver_id)
  for update;

  if existing.status = 'accepted' then
    return 'connected';
  elsif existing.requester_id = me then
    -- Still waiting, or they said no. Asking again is not possible either way.
    return case existing.status when 'pending' then 'sent' else 'declined' end;
  elsif existing.status = 'pending' then
    update public.connections set status = 'accepted' where id = existing.id;
    return 'connected';
  else
    -- I declined them before and have changed my mind.
    update public.connections
    set requester_id = me, receiver_id = p_receiver_id, status = 'pending',
        message = nullif(trim(p_message), ''), created_at = now()
    where id = existing.id;
    return 'sent';
  end if;
end;
$$;

create function public.respond_to_request(p_requester_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  update public.connections
  set status = case when p_accept then 'accepted' else 'declined' end
  where requester_id = p_requester_id and receiver_id = me and status = 'pending';
  if not found then
    raise exception 'This request is no longer waiting';
  end if;
end;
$$;

-- Cancels a request I sent, or ends a connection.
create function public.remove_connection(p_person_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  delete from public.connections
  where (requester_id = me and receiver_id = p_person_id and status in ('pending', 'accepted'))
     or (requester_id = p_person_id and receiver_id = me and status = 'accepted');
end;
$$;

revoke all on function
  public.search_members(text, uuid, text, uuid, integer, integer),
  public.suggested_members(integer),
  public.my_network(text),
  public.get_member(uuid),
  public.discover_filters(),
  public.send_connection_request(uuid, text),
  public.respond_to_request(uuid, boolean),
  public.remove_connection(uuid)
from public, anon;

grant execute on function
  public.search_members(text, uuid, text, uuid, integer, integer),
  public.suggested_members(integer),
  public.my_network(text),
  public.get_member(uuid),
  public.discover_filters(),
  public.send_connection_request(uuid, text),
  public.respond_to_request(uuid, boolean),
  public.remove_connection(uuid)
to authenticated;
