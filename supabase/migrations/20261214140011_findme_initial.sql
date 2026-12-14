create extension if not exists pg_trgm with schema extensions;

-- ========== Helpers ==========
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ========== Moderators (role vérifié côté base, invisible du client) ==========
create table public.moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.moderators enable row level security;
revoke all on public.moderators from anon, authenticated;

create or replace function public.is_moderator()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.moderators m where m.user_id = (select auth.uid()));
$$;
revoke execute on function public.is_moderator() from public, anon;
grant execute on function public.is_moderator() to authenticated;

-- ========== Profiles ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) between 1 and 100),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(left(trim(coalesce(new.raw_user_meta_data->>'full_name','')), 100), ''))
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, full_name, avatar_url) on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant delete on public.profiles to authenticated;

create policy profiles_select_authenticated on public.profiles for select to authenticated using (true);
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_delete_own on public.profiles for delete to authenticated using (id = (select auth.uid()));

-- ========== Listings ==========
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text check (description is null or char_length(description) <= 2000),
  category text not null check (char_length(trim(category)) > 0),
  location text not null check (char_length(trim(location)) between 1 and 200),
  status text not null check (status in ('Perdu','Retrouvé')),
  photo_url text not null check (char_length(trim(photo_url)) > 0),
  photo_path text,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  is_resolved boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);
create trigger listings_set_updated_at before update on public.listings
  for each row execute function public.set_updated_at();

create index listings_owner_id_idx on public.listings (owner_id);
create index listings_category_idx on public.listings (category);
create index listings_status_idx on public.listings (status);
create index listings_created_at_idx on public.listings (created_at desc, id desc);
create index listings_geo_idx on public.listings (latitude, longitude) where latitude is not null;
create index listings_title_trgm_idx on public.listings using gin (title extensions.gin_trgm_ops);
create index listings_location_trgm_idx on public.listings using gin (location extensions.gin_trgm_ops);

alter table public.listings enable row level security;
revoke all on public.listings from anon, authenticated;
grant select on public.listings to anon, authenticated;
grant insert (owner_id, title, description, category, location, status, photo_url, photo_path, latitude, longitude)
  on public.listings to authenticated;
grant update (title, description, category, location, status, photo_url, photo_path, latitude, longitude, is_resolved, deleted_at)
  on public.listings to authenticated;
grant delete on public.listings to authenticated;

create policy listings_select_public on public.listings for select to anon, authenticated
  using (deleted_at is null or owner_id = (select auth.uid()));
create policy listings_insert_own on public.listings for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy listings_update_own on public.listings for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy listings_delete_own on public.listings for delete to authenticated
  using (owner_id = (select auth.uid()));

-- ========== Conversations ==========
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  initiator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, initiator_id)
);
create index conversations_updated_at_idx on public.conversations (updated_at desc);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);
create index conversation_participants_user_idx on public.conversation_participants (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index messages_conversation_created_idx on public.messages (conversation_id, created_at desc);
create trigger messages_set_updated_at before update on public.messages
  for each row execute function public.set_updated_at();

create or replace function public.is_conversation_participant(p_conversation_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = p_conversation_id and cp.user_id = (select auth.uid())
  );
$$;
revoke execute on function public.is_conversation_participant(uuid) from public, anon;
grant execute on function public.is_conversation_participant(uuid) to authenticated;

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set updated_at = now() where id = new.conversation_id;
  return new;
end $$;
revoke execute on function public.touch_conversation() from public, anon, authenticated;
create trigger messages_touch_conversation after insert on public.messages
  for each row execute function public.touch_conversation();

create or replace function public.start_conversation(p_listing_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_conv uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select owner_id into v_owner from public.listings where id = p_listing_id and deleted_at is null;
  if v_owner is null then
    raise exception 'listing_not_found' using errcode = 'P0002';
  end if;
  if v_owner = v_uid then
    raise exception 'cannot_message_self' using errcode = '22023';
  end if;
  insert into public.conversations (listing_id, initiator_id)
  values (p_listing_id, v_uid)
  on conflict (listing_id, initiator_id) do update set listing_id = excluded.listing_id
  returning id into v_conv;
  insert into public.conversation_participants (conversation_id, user_id)
  values (v_conv, v_uid), (v_conv, v_owner)
  on conflict do nothing;
  return v_conv;
end $$;
revoke execute on function public.start_conversation(uuid) from public, anon;
grant execute on function public.start_conversation(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
revoke all on public.conversations, public.conversation_participants, public.messages from anon, authenticated;
grant select on public.conversations to authenticated;
grant select on public.conversation_participants to authenticated;
grant update (last_read_at) on public.conversation_participants to authenticated;
grant select on public.messages to authenticated;
grant insert (conversation_id, sender_id, content) on public.messages to authenticated;
grant update (content) on public.messages to authenticated;

create policy conversations_select_participant on public.conversations for select to authenticated
  using (public.is_conversation_participant(id));
create policy participants_select_same_conversation on public.conversation_participants for select to authenticated
  using (public.is_conversation_participant(conversation_id));
create policy participants_update_own_read on public.conversation_participants for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy messages_select_participant on public.messages for select to authenticated
  using (public.is_conversation_participant(conversation_id));
create policy messages_insert_participant on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));
create policy messages_update_own on public.messages for update to authenticated
  using (sender_id = (select auth.uid()) and public.is_conversation_participant(conversation_id))
  with check (sender_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));

alter publication supabase_realtime add table public.messages;

-- ========== Reports ==========
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 1 and 100),
  details text check (details is null or char_length(details) <= 1000),
  status text not null default 'pending' check (status in ('pending','reviewed','rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (reporter_id, listing_id)
);
create index reports_listing_idx on public.reports (listing_id);
create index reports_status_idx on public.reports (status, created_at desc);

create or replace function public.reports_set_review()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_at = now();
    new.reviewed_by = auth.uid();
  end if;
  return new;
end $$;
revoke execute on function public.reports_set_review() from public, anon, authenticated;
create trigger reports_set_review before update on public.reports
  for each row execute function public.reports_set_review();

alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (reporter_id, listing_id, reason, details) on public.reports to authenticated;
grant update (status) on public.reports to authenticated;

create policy reports_select_own_or_moderator on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());
create policy reports_insert_own on public.reports for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and exists (select 1 from public.listings l where l.id = listing_id and l.owner_id <> (select auth.uid()))
  );
create policy reports_update_moderator on public.reports for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());
