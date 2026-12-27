-- Direct chats between two connected people, and one group chat per year group.

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('direct', 'group')),
  -- Set for a year group's chat only.
  year_group_id uuid unique references public.year_groups (id) on delete cascade,
  -- The two people's ids in order, so a pair can only ever have one chat.
  direct_key text unique,
  created_at timestamptz not null default now(),
  check ((type = 'group') = (year_group_id is not null)),
  check ((type = 'direct') = (direct_key is not null))
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, profile_id)
);
create index conversation_members_profile_idx on public.conversation_members (profile_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  -- Empty when the member who wrote it has left.
  sender_id uuid references public.profiles (id) on delete set null,
  body text not null check (length(trim(body)) > 0 and length(body) <= 2000),
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at desc);

create function private.is_in_conversation(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_active_member() and exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation_id and profile_id = (select auth.uid())
  );
$$;

-- Old direct chats stay readable after a connection ends, but nobody can write in them.
create function private.can_write_in(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_in_conversation(p_conversation_id) and exists (
    select 1 from public.conversations c
    where c.id = p_conversation_id
      and (c.type = 'group' or exists (
        select 1 from public.conversation_members other
        where other.conversation_id = c.id
          and other.profile_id <> (select auth.uid())
          and other.profile_id in (select private.connected_ids((select auth.uid())))
      ))
  );
$$;

revoke all on function private.is_in_conversation(uuid), private.can_write_in(uuid) from public;
grant execute on function private.is_in_conversation(uuid), private.can_write_in(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

revoke all on public.conversations, public.conversation_members, public.messages from anon, authenticated;
grant select on public.messages to authenticated;
-- created_at is left out, so nobody can back-date a message.
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;

create policy "Members read messages in their conversations"
  on public.messages for select to authenticated
  using (private.is_in_conversation(conversation_id));

create policy "Members write in their open conversations"
  on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.can_write_in(conversation_id));

-- Year group chats look after themselves: made with the year group, joined at sign-up.
create function private.create_year_group_chat()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.conversations (type, year_group_id) values ('group', new.id);
  return new;
end;
$$;

create function private.join_year_group_chat()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.conversation_members (conversation_id, profile_id)
  select id, new.id from public.conversations where year_group_id = new.year_group_id;
  return new;
end;
$$;

revoke all on function private.create_year_group_chat(), private.join_year_group_chat() from public;

create trigger on_year_group_created
  after insert on public.year_groups
  for each row execute function private.create_year_group_chat();

create trigger on_profile_created
  after insert on public.profiles
  for each row execute function private.join_year_group_chat();

-- The year groups and members that were here before this migration.
insert into public.conversations (type, year_group_id)
select 'group', id from public.year_groups;

insert into public.conversation_members (conversation_id, profile_id)
select c.id, p.id from public.profiles p
join public.conversations c on c.year_group_id = p.year_group_id;

-- Everything the Messages list and the top of a chat show.
create function public.my_conversations(p_conversation_id uuid default null)
returns table (
  id uuid,
  type text,
  title text,
  subtitle text,
  photo text,
  person_id uuid,
  can_write boolean,
  last_message text,
  last_sender text,
  last_message_at timestamptz,
  unread_count integer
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
  select
    c.id,
    c.type,
    case when c.type = 'group' then yg.name else coalesce(person.full_name, 'Former member') end,
    case
      when c.type = 'group' then (
        select count(*) || ' members' from public.conversation_members everyone
        where everyone.conversation_id = c.id)
      else person_group.name
    end,
    person.avatar_url,
    person.id,
    private.can_write_in(c.id),
    latest.body,
    case when latest.sender_id = me then 'You' else split_part(sender.full_name, ' ', 1) end,
    latest.created_at,
    (
      select count(*)::integer from public.messages m
      where m.conversation_id = c.id and m.created_at > mine.last_read_at
        and m.sender_id is distinct from me
    )
  from public.conversation_members mine
  join public.conversations c on c.id = mine.conversation_id
  left join public.year_groups yg on yg.id = c.year_group_id
  left join public.conversation_members other
    on c.type = 'direct' and other.conversation_id = c.id and other.profile_id <> me
  left join public.profiles person on person.id = other.profile_id
  left join public.year_groups person_group on person_group.id = person.year_group_id
  left join lateral (
    select m.body, m.sender_id, m.created_at from public.messages m
    where m.conversation_id = c.id order by m.created_at desc limit 1
  ) latest on true
  left join public.profiles sender on sender.id = latest.sender_id
  where mine.profile_id = me
    and case when p_conversation_id is null
      -- An opened chat with nothing in it yet stays off the list.
      then c.type = 'group' or latest.created_at is not null
      else c.id = p_conversation_id end
  order by latest.created_at desc nulls last, yg.name;
end;
$$;

-- Finds or starts the chat with a connection and returns its id.
create function public.open_conversation(p_person_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
  pair_key text := least(me, p_person_id) || ':' || greatest(me, p_person_id);
  found_id uuid;
begin
  select id into found_id from public.conversations where direct_key = pair_key;
  if found_id is not null then
    return found_id;
  end if;

  if p_person_id not in (select private.connected_ids(me)) then
    raise exception 'You can message people once you are connected';
  end if;

  insert into public.conversations (type, direct_key) values ('direct', pair_key)
  on conflict (direct_key) do nothing
  returning id into found_id;
  if found_id is null then
    -- The other person opened it at the same moment.
    select id into found_id from public.conversations where direct_key = pair_key;
    return found_id;
  end if;

  insert into public.conversation_members (conversation_id, profile_id)
  values (found_id, me), (found_id, p_person_id);
  return found_id;
end;
$$;

create function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_active_member();
begin
  update public.conversation_members set last_read_at = now()
  where conversation_id = p_conversation_id and profile_id = me;
end;
$$;

revoke all on function
  public.my_conversations(uuid), public.open_conversation(uuid), public.mark_conversation_read(uuid)
from public, anon;
grant execute on function
  public.my_conversations(uuid), public.open_conversation(uuid), public.mark_conversation_read(uuid)
to authenticated;

-- Live updates. Supabase checks the read policy above before sending anyone a message.
alter publication supabase_realtime add table public.messages;

-- Who is online. Only active members can join this channel.
create policy "Active members see who is online"
  on realtime.messages for select to authenticated
  using (
    (select realtime.topic()) = 'online' and extension = 'presence'
    and (select private.is_active_member())
  );

create policy "Active members show as online"
  on realtime.messages for insert to authenticated
  with check (
    (select realtime.topic()) = 'online' and extension = 'presence'
    and (select private.is_active_member())
  );
