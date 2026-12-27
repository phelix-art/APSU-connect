-- Events. Only admins post them. Every active member can say they are going.

create table public.events (
  id uuid primary key default gen_random_uuid(),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  title text not null check (length(trim(title)) between 3 and 120),
  category text not null default 'Event' check (length(trim(category)) between 1 and 30),
  description text not null default '' check (length(description) <= 3000),
  location text not null check (length(trim(location)) between 2 and 200),
  starts_at timestamptz not null,
  image_url text,
  created_at timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at);

create table public.event_rsvps (
  event_id uuid not null references public.events (id) on delete cascade,
  profile_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, profile_id)
);
create index event_rsvps_profile_idx on public.event_rsvps (profile_id);

alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;

revoke all on public.events, public.event_rsvps from anon, authenticated;
grant select, delete on public.events to authenticated;
grant insert (title, category, description, location, starts_at, image_url),
      update (title, category, description, location, starts_at, image_url)
  on public.events to authenticated;
grant select, delete on public.event_rsvps to authenticated;
grant insert (event_id) on public.event_rsvps to authenticated;

create policy "Active members read events"
  on public.events for select to authenticated
  using ((select private.is_active_member()));

create policy "Admins post events"
  on public.events for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins edit events"
  on public.events for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete events"
  on public.events for delete to authenticated
  using ((select private.is_admin()));

create policy "Active members see who is going"
  on public.event_rsvps for select to authenticated
  using ((select private.is_active_member()));

create policy "Members RSVP to events that have not started"
  on public.event_rsvps for insert to authenticated
  with check (
    profile_id = (select auth.uid())
    and (select private.is_active_member())
    and exists (select 1 from public.events e where e.id = event_id and e.starts_at > now())
  );

create policy "Members cancel their own RSVP"
  on public.event_rsvps for delete to authenticated
  using (profile_id = (select auth.uid()) and (select private.is_active_member()));

-- An event with its numbers. security_invoker keeps the policies above in force.
create view public.event_cards
with (security_invoker = true)
as
select
  e.id, e.title, e.category, e.description, e.location, e.starts_at, e.image_url,
  (select count(*) from public.event_rsvps r
   join public.profiles p on p.id = r.profile_id and p.status = 'active'
   where r.event_id = e.id)::integer as going_count,
  exists (select 1 from public.event_rsvps r
          where r.event_id = e.id and r.profile_id = (select auth.uid())) as am_going
from public.events e;

revoke all on public.event_cards from anon, authenticated;
grant select on public.event_cards to authenticated;

create function public.event_attendees(p_event_id uuid)
returns setof public.member_card
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_active_member();
  return query
  select * from private.member_cards(array(
    select r.profile_id from public.event_rsvps r where r.event_id = p_event_id order by r.created_at
  ));
end;
$$;
revoke all on function public.event_attendees(uuid) from public, anon;
grant execute on function public.event_attendees(uuid) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-images', 'event-images', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Active members view event photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'event-images' and (select private.is_active_member()));

create policy "Admins add event photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'event-images' and (select private.is_admin()));

create policy "Admins delete event photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'event-images' and (select private.is_admin()));
