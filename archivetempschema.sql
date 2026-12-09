-- ZERX GAME – شغّل هذا الملف مرة واحدة في Supabase → SQL Editor
create table public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null, category text not null,
  type text not null default 'web' check (type in ('web','pc','android')),
  link text check (link is null or link like 'https://%'),
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  plays integer not null default 0, description text,
  featured boolean not null default false, cover text, bg text,
  created_at timestamptz not null default now()
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.favorites (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  game_id uuid not null references public.games on delete cascade,
  primary key (user_id, game_id)
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from admins where user_id = auth.uid()) $$;
alter table public.games enable row level security;
alter table public.admins enable row level security;
alter table public.favorites enable row level security;
create policy "games readable by all" on public.games for select using (true);
create policy "admins manage games" on public.games for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());
create policy "own favorites" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
insert into storage.buckets (id, name, public) values ('games', 'games', true);
create policy "admins upload images" on storage.objects for insert to authenticated with check (bucket_id = 'games' and public.is_admin());
create policy "admins edit images" on storage.objects for update to authenticated using (bucket_id = 'games' and public.is_admin());
create policy "admins delete images" on storage.objects for delete to authenticated using (bucket_id = 'games' and public.is_admin());
