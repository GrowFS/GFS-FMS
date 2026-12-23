-- FMS migration 01/04 — extensions & trigger helpers (no table references)
-- Run in order in Supabase SQL editor (or supabase db push).

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
