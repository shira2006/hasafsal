-- Benches disappear 5 hours after they are posted, because the city clears the streets about then.
-- The clock does not run on Saturday (Israel time): a bench posted on Friday evening is still there on Sunday morning.
-- Expired benches are hidden by the read policy (nothing is deleted yet: no cleanup job for rows and photos).

alter table public.items add column if not exists expires_at timestamptz;

-- When does a bench posted at `posted` expire? Counts 5 hours, skipping every Saturday (Asia/Jerusalem).
-- Examples: Friday 22:00 -> Sunday 03:00.  Saturday 10:00 -> Sunday 05:00.  Monday 10:00 -> Monday 15:00.
create or replace function public.bench_expires_at(posted timestamptz)
returns timestamptz
language plpgsql
immutable
as $$
declare
  local_time timestamp := posted at time zone 'Asia/Jerusalem';
  remaining interval := interval '5 hours';
  next_midnight timestamp;
begin
  loop
    -- Saturday: the clock is paused until the day ends (extract dow: Sunday = 0 ... Saturday = 6)
    if extract(dow from local_time) = 6 then
      local_time := date_trunc('day', local_time) + interval '1 day';
      continue;
    end if;

    next_midnight := date_trunc('day', local_time) + interval '1 day';
    if next_midnight - local_time >= remaining then
      local_time := local_time + remaining;
      exit;
    end if;
    remaining := remaining - (next_midnight - local_time);
    local_time := next_midnight;
  end loop;

  return local_time at time zone 'Asia/Jerusalem';
end;
$$;

-- Every new bench gets its expiry from the database (the browser cannot choose it), unless one is given (seed data)
create or replace function public.set_bench_expires_at()
returns trigger
language plpgsql
as $$
begin
  if new.expires_at is null then
    new.expires_at := public.bench_expires_at(coalesce(new.created_at, now()));
  end if;
  return new;
end;
$$;

drop trigger if exists items_set_expires_at on public.items;
create trigger items_set_expires_at
  before insert on public.items
  for each row execute function public.set_bench_expires_at();

-- Benches that already exist get their expiry from the time they were posted
update public.items set expires_at = public.bench_expires_at(created_at) where expires_at is null;
alter table public.items alter column expires_at set not null;

create index if not exists items_expires_at_idx on public.items (expires_at);

-- Expired benches are invisible: in the map, by id, and in Realtime
drop policy if exists "items read" on public.items;
create policy "items read" on public.items for select using (expires_at > now());
