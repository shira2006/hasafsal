-- Categories, a mark for updated benches, and "I'm on my way". Safe to run again.
--
--   items.categories     what is on the bench (up to 3), chosen by whoever posts it
--   items.is_update      true only for a bench made by replace_bench
--   items.on_way_count   how many people said they are on their way, changed only by go_to_bench
--
-- Older clients keep working: every new column has a default, and replace_bench still accepts the four old parameters.

alter table public.items add column if not exists categories text[] not null default '{}';
alter table public.items add column if not exists is_update boolean not null default false;
alter table public.items add column if not exists on_way_count integer not null default 0;

-- `<@` is false when the array holds a null, so nulls are refused too. The first line refuses nested arrays.
alter table public.items drop constraint if exists items_categories_valid;
alter table public.items add constraint items_categories_valid check (
  coalesce(array_ndims(categories), 1) = 1
  and cardinality(categories) <= 3
  and categories <@ array['furniture', 'books', 'home', 'clothes', 'kids', 'electric', 'plants', 'other']::text[]
);

-- ---------- Values that only the database sets ----------

-- Sent values are replaced and not refused, like the times in set_bench_expires_at. Must stay security invoker:
-- current_user is then the role that inserts (replace_bench inserts as its owner, and so does seed.sql).
create or replace function public.reset_bench_server_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.is_update := false;
    new.on_way_count := 0;
  end if;
  return new;
end;
$$;

revoke all on function public.reset_bench_server_fields() from public, anon, authenticated;

drop trigger if exists items_reset_server_fields on public.items;
create trigger items_reset_server_fields
  before insert on public.items
  for each row execute function public.reset_bench_server_fields();

-- Benches are never edited through the API (there is no update policy either)
revoke update on public.items from anon, authenticated;

-- ---------- "I'm on my way" ----------

-- One row per person per bench. They disappear with the bench. Nobody reads or writes them directly.
create table if not exists public.bench_visitors (
  bench_id uuid not null references public.items (id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (bench_id, user_id)
);

alter table public.bench_visitors enable row level security;
revoke all on public.bench_visitors from public, anon, authenticated;

-- A new kind of counted action
alter table public.bench_events drop constraint if exists bench_events_kind_check;
alter table public.bench_events add constraint bench_events_kind_check
  check (kind in ('take', 'report', 'replace', 'post', 'go'));

-- Records the caller once per bench and returns how many people are on their way
create or replace function public.go_to_bench(p_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  added integer;
  total integer;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  perform public.check_rate_limit(uid, 'go', 60, interval '1 hour');

  -- Calls for the same bench wait for each other here. Locking before the insert also avoids a deadlock with a
  -- removal: the insert's foreign key would otherwise take a weaker lock first.
  perform 1 from public.items where id = p_id and expires_at > now() for no key update;
  if not found then
    raise exception 'bench_gone';
  end if;

  insert into public.bench_visitors (bench_id, user_id) values (p_id, uid) on conflict do nothing;
  get diagnostics added = row_count;

  -- A repeated call changes nothing, so it sends no Realtime event
  if added > 0 then
    update public.items set on_way_count = on_way_count + 1 where id = p_id returning on_way_count into total;
  else
    select on_way_count into total from public.items where id = p_id;
  end if;
  return total;
end;
$$;

revoke all on function public.go_to_bench(uuid) from public, anon;
grant execute on function public.go_to_bench(uuid) to authenticated;

-- ---------- An update, now with categories ----------

-- The old signature is dropped: with both, a call with four parameters would be ambiguous.
-- Same as before, plus p_categories (null = keep the old bench's categories) and is_update.
drop function if exists public.replace_bench(uuid, text, text, text);
create or replace function public.replace_bench(
  p_old_id uuid,
  p_description text,
  p_photo_url text,
  p_photo_path text,
  p_categories text[] default null
)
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

  insert into public.items (lat, lng, description, address, photo_url, photo_path, created_by, categories, is_update)
  values (
    old_row.lat, old_row.lng, nullif(btrim(coalesce(p_description, '')), ''), old_row.address,
    p_photo_url, p_photo_path, uid, coalesce(p_categories, old_row.categories), true
  )
  returning * into new_row;

  delete from public.items where id = p_old_id;
  return new_row;
end;
$$;

revoke all on function public.replace_bench(uuid, text, text, text, text[]) from public, anon;
grant execute on function public.replace_bench(uuid, text, text, text, text[]) to authenticated;
