-- Cocktail Underground accounts: saved recipes and My Bar.
-- Run this once in the Supabase SQL editor. Safe to run again.
--
-- Logins live in Supabase's own auth.users table. These two tables hold what a
-- visitor saves. Row level security means the browser can talk to Supabase
-- directly: each person can only see and change their own rows.

create table if not exists public.favorites (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- matches recipeUrlSlug in Strapi
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9-]{1,200}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_slug)
);

create table if not exists public.bar_items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- a key from data/barItems.js in the frontend, e.g. "bourbon" or "angostura-bitters"
  item_key text not null check (char_length(item_key) between 1 and 80),
  -- optional, typed by the visitor: "Buffalo Trace"
  bottle_name text check (bottle_name is null or char_length(bottle_name) <= 120),
  created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);

alter table public.favorites enable row level security;
alter table public.bar_items enable row level security;

drop policy if exists "People manage their own favorites" on public.favorites;
create policy "People manage their own favorites"
  on public.favorites
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "People manage their own bar" on public.bar_items;
create policy "People manage their own bar"
  on public.bar_items
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Signed-out visitors get nothing from these tables.
revoke all on public.favorites from anon;
revoke all on public.bar_items from anon;
grant select, insert, update, delete on public.favorites to authenticated;
grant select, insert, update, delete on public.bar_items to authenticated;
