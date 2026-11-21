-- The only ways to remove or replace a bench: three functions that check who asks and how often. Safe to run again.
--
--   take_bench(id)                      "I took it": removes the bench
--   report_missing(id)                  "It is not here": removes it when the poster says so, or a second person does
--   replace_bench(old_id, ...)          an update: the new bench is inserted and the old one removed in ONE transaction
--
-- They run with the owner's rights (security definer), because nobody else may delete. Each needs a signed-in user
-- (anonymous sign-ins count) and counts actions per user in bench_events (a rate limit).

-- ---------- Bookkeeping tables: nobody reads or writes them directly ----------

create table if not exists public.bench_events (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  kind text not null check (kind in ('take', 'report', 'replace')),
  created_at timestamptz not null default now()
);
create index if not exists bench_events_user_kind_time_idx on public.bench_events (user_id, kind, created_at desc);

-- One report per person per bench. They disappear with the bench.
create table if not exists public.bench_reports (
  bench_id uuid not null references public.items (id) on delete cascade,
  reporter uuid not null,
  created_at timestamptz not null default now(),
  primary key (bench_id, reporter)
);

alter table public.bench_events enable row level security;
alter table public.bench_reports enable row level security;
-- (no policies = no access through the API) and no table privileges either
revoke all on public.bench_events from anon, authenticated;
revoke all on public.bench_reports from anon, authenticated;

-- ---------- Rate limit ----------

-- Counts this action for the user, or raises 'rate_limited' when they did it too many times within the window
create or replace function public.check_rate_limit(p_user uuid, p_kind text, p_max integer, p_window interval)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    select count(*) from public.bench_events
    where user_id = p_user and kind = p_kind and created_at > now() - p_window
  ) >= p_max then
    raise exception 'rate_limited';
  end if;
  insert into public.bench_events (user_id, kind) values (p_user, p_kind);
end;
$$;

revoke all on function public.check_rate_limit(uuid, text, integer, interval) from public, anon, authenticated;

-- ---------- "I took it" ----------

-- Returns true if the bench was removed, false if it was already gone (someone else took it first)
create or replace function public.take_bench(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  removed integer;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  perform public.check_rate_limit(uid, 'take', 30, interval '1 hour');

  delete from public.items where id = p_id and expires_at > now();
  get diagnostics removed = row_count;
  return removed > 0;
end;
$$;

-- ---------- "It is not here" ----------

-- One report is only a note. The bench is removed when its poster reports it, or when a second person does.
-- Returns 'removed', 'recorded' (waiting for a second report) or 'gone' (it was already removed).
create or replace function public.report_missing(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  poster uuid;
  reports integer;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  perform public.check_rate_limit(uid, 'report', 30, interval '1 hour');

  select created_by into poster from public.items where id = p_id and expires_at > now();
  if not found then
    return 'gone';
  end if;

  insert into public.bench_reports (bench_id, reporter) values (p_id, uid) on conflict do nothing;
  select count(*) into reports from public.bench_reports where bench_id = p_id;

  if poster = uid or reports >= 2 then
    delete from public.items where id = p_id;
    return 'removed';
  end if;
  return 'recorded';
end;
$$;

-- ---------- An update ----------

-- Replaces a bench with a new one at the same place and address: a new description, and a photo that is either the
-- old one or one the caller just uploaded to their own folder. Returns the new bench. Nothing is half done: if the
-- insert fails, the old bench stays.
create or replace function public.replace_bench(p_old_id uuid, p_description text, p_photo_url text, p_photo_path text)
returns public.items
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  old_row public.items;
  new_row public.items;
  url_end text;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  perform public.check_rate_limit(uid, 'replace', 20, interval '1 hour');

  select * into old_row from public.items where id = p_old_id and expires_at > now() for update;
  if not found then
    raise exception 'bench_gone';
  end if;

  -- The photo must be one of ours: the old one, or a file in the caller's own folder of the bucket
  if p_photo_url is not null then
    url_end := '/storage/v1/object/public/item-photos/' || coalesce(p_photo_path, '');
    if p_photo_path is null
       or right(p_photo_url, length(url_end)) <> url_end
       or not (p_photo_path = old_row.photo_path or p_photo_path like uid::text || '/%') then
      raise exception 'invalid_photo';
    end if;
  end if;

  insert into public.items (lat, lng, description, address, photo_url, photo_path, created_by)
  values (old_row.lat, old_row.lng, nullif(btrim(coalesce(p_description, '')), ''), old_row.address, p_photo_url, p_photo_path, uid)
  returning * into new_row;

  delete from public.items where id = p_old_id;
  return new_row;
end;
$$;

-- Supabase gives every new function to anon too: only signed-in users may call these
revoke all on function public.take_bench(uuid) from public, anon;
revoke all on function public.report_missing(uuid) from public, anon;
revoke all on function public.replace_bench(uuid, text, text, text) from public, anon;
grant execute on function public.take_bench(uuid) to authenticated;
grant execute on function public.report_missing(uuid) to authenticated;
grant execute on function public.replace_bench(uuid, text, text, text) to authenticated;
