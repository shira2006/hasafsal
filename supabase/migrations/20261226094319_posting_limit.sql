-- A user can post at most 10 benches per hour. Safe to run again.
--
-- Posting stays a plain insert into `items`, so a trigger counts it in bench_events, like the functions in
-- bench_rpc.sql count theirs.

-- A new kind of counted action
alter table public.bench_events drop constraint if exists bench_events_kind_check;
alter table public.bench_events add constraint bench_events_kind_check
  check (kind in ('take', 'report', 'replace', 'post'));

-- Same as before, plus a lock: requests of one user for one kind of action wait for each other. Without it, requests
-- sent at the same moment all count before any of them is recorded, and all pass.
create or replace function public.check_rate_limit(p_user uuid, p_kind text, p_max integer, p_window interval)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Held until the transaction ends. Must be its own statement: the count below then sees what the others recorded.
  perform pg_advisory_xact_lock(hashtextextended('rate_limit:' || p_kind || ':' || p_user::text, 0));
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

-- Runs with the owner's rights, because users may not call check_rate_limit themselves
create or replace function public.limit_posts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  perform public.check_rate_limit(uid, 'post', 10, interval '1 hour');
  return new;
end;
$$;

revoke all on function public.limit_posts() from public, anon, authenticated;

-- For each row, so many benches in one request count as many. Only for inserts that come from the API as a signed-in
-- user: replace_bench inserts as its owner (an update is not a post, and has its own limit), and so does seed.sql.
drop trigger if exists items_limit_posts on public.items;
create trigger items_limit_posts
  before insert on public.items
  for each row
  when (current_user = 'authenticated')
  execute function public.limit_posts();
