-- Shobdo shared dictionary history (Supabase)
-- Run this entire file in Supabase Dashboard > SQL Editor > New query.
create table if not exists public.shobdo_words (
  word text primary key,
  data jsonb not null default '{}'::jsonb,
  lookup_count bigint not null default 1,
  last_seen timestamptz not null default now()
);

alter table public.shobdo_words enable row level security;

drop policy if exists "Anyone can read shared Shobdo words" on public.shobdo_words;
create policy "Anyone can read shared Shobdo words"
on public.shobdo_words for select
to anon, authenticated
using (true);

create or replace function public.record_shobdo_word(payload jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_word text;
begin
  clean_word := lower(trim(coalesce(payload->>'word', '')));
  if clean_word = '' then
    raise exception 'Word is required';
  end if;

  insert into public.shobdo_words(word, data, lookup_count, last_seen)
  values (clean_word, payload - 'word', 1, now())
  on conflict (word) do update
    set data = excluded.data,
        lookup_count = public.shobdo_words.lookup_count + 1,
        last_seen = now();
end;
$$;

grant execute on function public.record_shobdo_word(jsonb) to anon, authenticated;
grant select on public.shobdo_words to anon, authenticated;
