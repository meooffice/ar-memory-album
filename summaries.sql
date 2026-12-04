-- Run once in Supabase SQL Editor (safe to run again)
alter table public.memories add column if not exists summary_te text;
alter table public.memories add column if not exists summary_en text;
