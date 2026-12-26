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
  -- the key of a Bar Item in Strapi, e.g. "bourbon" or "angostura-bitters"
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

-- Recipe ratings: one row per vote.
--
-- The browser never touches these tables. Every vote goes through
-- pages/api/rate.js, which uses the service role key, then writes the recipe's
-- new total to Strapi (that's the number the recipe page shows). So there are
-- no policies here on purpose: with row level security on and no policy,
-- signed-in and signed-out visitors alike get nothing.
--
-- `source` is the Strapi the vote was counted against, e.g. "localhost:1337"
-- when testing with npm run dev:local. It keeps test votes out of the real
-- totals even though both use this one Supabase project.

create table if not exists public.recipe_votes (
  id uuid primary key default gen_random_uuid(),
  source text not null check (char_length(source) between 1 and 200),
  -- matches recipeUrlSlug in Strapi
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9-]{1,200}$'),
  rating smallint not null check (rating between 1 and 5),
  -- Set for a signed-in vote. Deleting the account keeps the vote in the total
  -- but drops the link to the person.
  user_id uuid references auth.users (id) on delete set null,
  -- Set for a signed-out vote: a scrambled marker made from the visitor's IP
  -- address and the date. It changes every day and can't be turned back into
  -- an IP address. It's only there to stop repeat votes.
  voter_hash text check (voter_hash is null or char_length(voter_hash) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- One vote per recipe per account. Changing it updates this row.
  unique (source, recipe_slug, user_id)
);

-- One signed-out vote per recipe per visitor per day.
create unique index if not exists recipe_votes_one_per_visitor_per_day
  on public.recipe_votes (source, recipe_slug, voter_hash)
  where user_id is null and voter_hash is not null;

-- For the daily limit on signed-out votes.
create index if not exists recipe_votes_voter_hash on public.recipe_votes (voter_hash);

-- The votes each recipe already had in Strapi before votes were kept here.
-- Filled in by the rate route the first time a recipe gets a vote.
create table if not exists public.recipe_rating_baselines (
  source text not null check (char_length(source) between 1 and 200),
  recipe_slug text not null check (recipe_slug ~ '^[a-z0-9-]{1,200}$'),
  rating_count integer not null check (rating_count >= 0),
  rating_total integer not null check (rating_total >= 0),
  created_at timestamptz not null default now(),
  primary key (source, recipe_slug)
);

alter table public.recipe_votes enable row level security;
alter table public.recipe_rating_baselines enable row level security;

revoke all on public.recipe_votes from anon, authenticated;
revoke all on public.recipe_rating_baselines from anon, authenticated;
grant select, insert, update, delete on public.recipe_votes to service_role;
grant select, insert, update, delete on public.recipe_rating_baselines to service_role;

-- A recipe's true count and total: what it had before, plus every vote here.
create or replace function public.recipe_rating_totals(p_source text, p_slug text)
returns table (rating_count integer, rating_total integer)
language sql
stable
set search_path = ''
as $$
  select
    (coalesce(max(b.rating_count), 0) + (
      select count(*) from public.recipe_votes v where v.source = p_source and v.recipe_slug = p_slug
    ))::integer,
    (coalesce(max(b.rating_total), 0) + (
      select coalesce(sum(v.rating), 0) from public.recipe_votes v where v.source = p_source and v.recipe_slug = p_slug
    ))::integer
  from public.recipe_rating_baselines b
  where b.source = p_source and b.recipe_slug = p_slug;
$$;

revoke all on function public.recipe_rating_totals(text, text) from public, anon, authenticated;
grant execute on function public.recipe_rating_totals(text, text) to service_role;

create table if not exists public.bar_bottles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_key text not null check (item_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(item_key) <= 80),
  name text not null check (char_length(name) between 1 and 120),
  sealed boolean not null default true,
  fill smallint not null default 100 check (fill between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bar_bottles_user on public.bar_bottles (user_id);

alter table public.bar_bottles enable row level security;

drop policy if exists "People manage their own bottles" on public.bar_bottles;
create policy "People manage their own bottles"
  on public.bar_bottles
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.bar_bottles from anon;
grant select, insert, update, delete on public.bar_bottles to authenticated;

create or replace function public.bar_bottles_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.bar_bottles where user_id = new.user_id) >= 1000 then
    raise exception 'Too many bottles' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists bar_bottles_limit on public.bar_bottles;
create trigger bar_bottles_limit
  before insert on public.bar_bottles
  for each row execute function public.bar_bottles_limit();

alter table public.bar_bottles add column if not exists size_ml integer not null default 750;
alter table public.bar_bottles add column if not exists location text;

alter table public.bar_bottles drop constraint if exists bar_bottles_size_ml_check;
alter table public.bar_bottles
  add constraint bar_bottles_size_ml_check check (size_ml in (50, 200, 375, 750, 1000, 1750));

alter table public.bar_bottles drop constraint if exists bar_bottles_location_check;
alter table public.bar_bottles
  add constraint bar_bottles_location_check check (location is null or char_length(location) between 1 and 40);

create table if not exists public.bar_shares (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  handle text not null unique check (
    handle ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(handle) between 3 and 30
    and handle not in ('shared', 'admin', 'account', 'api', 'new', 'edit', 'settings', 'help', 'about')
  ),
  display_name text check (display_name is null or char_length(display_name) between 1 and 40),
  show_levels boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.bar_shares enable row level security;

drop policy if exists "People manage their own share" on public.bar_shares;
create policy "People manage their own share"
  on public.bar_shares
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.bar_shares from anon;
grant select, insert, update, delete on public.bar_shares to authenticated;

create or replace function public.shared_bar(p_handle text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'name', s.display_name,
    'levels', s.show_levels,
    'bottles', case
      when s.show_levels then coalesce((
        select jsonb_agg(
          jsonb_build_object('key', b.item_key, 'name', b.name, 'sealed', b.sealed, 'fill', b.fill, 'size', b.size_ml)
          order by b.created_at, b.id
        )
        from public.bar_bottles b
        where b.user_id = s.user_id
      ), '[]'::jsonb)
      else coalesce((
        select jsonb_agg(jsonb_build_object('key', d.item_key, 'name', d.name) order by d.name)
        from (
          select distinct on (b.item_key, lower(b.name)) b.item_key, b.name
          from public.bar_bottles b
          where b.user_id = s.user_id and (b.sealed or b.fill > 0)
          order by b.item_key, lower(b.name), b.created_at
        ) d
      ), '[]'::jsonb)
    end,
    'ticks', coalesce((
      select jsonb_agg(i.item_key order by i.item_key)
      from public.bar_items i
      where i.user_id = s.user_id
    ), '[]'::jsonb)
  )
  from public.bar_shares s
  where s.handle = lower(p_handle);
$$;

revoke all on function public.shared_bar(text) from public;
grant execute on function public.shared_bar(text) to anon, authenticated;
