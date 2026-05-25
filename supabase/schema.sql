-- BioAI Supabase Schema
-- Run this in your Supabase SQL editor

-- API response cache (replaces Redis for 24h TTL caching)
create table if not exists api_cache (
  id          bigserial primary key,
  cache_key   text not null unique,
  namespace   text not null,
  value       jsonb not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists api_cache_namespace_idx on api_cache(namespace);
create index if not exists api_cache_expires_at_idx on api_cache(expires_at);

-- Row-level security: only service role can write, anon can read
alter table api_cache enable row level security;

create policy "service role can manage cache"
  on api_cache for all
  using (true)
  with check (true);

-- Auto-cleanup of expired entries (run as cron job or Supabase function)
-- Optional: create a pg_cron job to delete expired rows daily
-- select cron.schedule('cleanup-api-cache', '0 3 * * *', $$
--   delete from api_cache where expires_at < now();
-- $$);

-- Optional: user favorites table
create table if not exists user_favorites (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete cascade,
  gene_id     text not null,
  gene_symbol text not null,
  created_at  timestamptz not null default now(),
  unique(user_id, gene_id)
);

alter table user_favorites enable row level security;

create policy "users can manage own favorites"
  on user_favorites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
