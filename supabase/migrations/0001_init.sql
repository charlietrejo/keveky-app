-- Keveky App — Supabase schema (RF-19..RF-23, RI-04, RI-05).
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- Auth users are created by Supabase Auth; this file owns their profile row,
-- the private movie list, avatars and the row-level-security policies.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  language text not null default 'es' check (language in ('es', 'en')),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

grant select, update on public.profiles to authenticated;

-- Create a profile for every new auth user. If the requested username is
-- already taken (or invalid), fall back to a deterministic suffix so signup
-- never leaves an orphan auth user without a profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  candidate text;
  suffix integer := 0;
begin
  base := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    split_part(coalesce(new.email, 'cinephile'), '@', 1),
    'cinephile'
  );
  base := lower(regexp_replace(base, '[^a-zA-Z0-9_]', '', 'g'));
  if length(base) < 3 then
    base := 'cinephile';
  end if;
  base := left(base, 20);
  candidate := base;

  while exists (
    select 1 from public.profiles where lower(username) = lower(candidate)
  ) loop
    suffix := suffix + 1;
    candidate := left(base, 20 - length(suffix::text) - 1) || '_' || suffix::text;
  end loop;

  insert into public.profiles (id, username)
  values (new.id, candidate)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Movies (private to each user)
-- ---------------------------------------------------------------------------
create table if not exists public.movies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  external_id bigint not null,
  title text not null,
  year integer,
  poster_url text,
  backdrop_url text,
  overview text not null default '',
  genres text[] not null default '{}',
  runtime integer,
  cast_members text[] not null default '{}',
  vote_average numeric(3, 1) check (
    vote_average is null or vote_average between 0 and 10
  ),
  status text not null default 'pending' check (status in ('pending', 'watched')),
  recommended_by text,
  added_at timestamptz not null default now(),
  watched_at timestamptz,
  rating integer check (rating is null or rating between 1 and 5),
  notes text,
  constraint movies_user_external_unique unique (user_id, external_id),
  constraint movies_watched_date_check check (status = 'watched' or watched_at is null)
);

create index if not exists movies_user_status_added_idx
  on public.movies (user_id, status, added_at desc);
create index if not exists movies_user_title_idx
  on public.movies (user_id, lower(title));
create index if not exists movies_genres_idx
  on public.movies using gin (genres);

alter table public.movies enable row level security;

drop policy if exists "movies_select_own" on public.movies;
create policy "movies_select_own"
  on public.movies for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "movies_insert_own" on public.movies;
create policy "movies_insert_own"
  on public.movies for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "movies_update_own" on public.movies;
create policy "movies_update_own"
  on public.movies for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "movies_delete_own" on public.movies;
create policy "movies_delete_own"
  on public.movies for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.movies to authenticated;

-- ---------------------------------------------------------------------------
-- Avatars (Supabase Storage)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
