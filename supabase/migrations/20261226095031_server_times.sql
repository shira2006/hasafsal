-- API users cannot choose when a bench was posted or when it expires: the database decides both. Safe to run again.
--
-- Before this, an insert could send its own expires_at and stay on the map for years. Sent times are replaced and not
-- refused, so an old client that sends them keeps working.

-- Must stay security invoker (the default): current_user is then the role that inserts. replace_bench inserts as its
-- owner and gives no times; seed.sql gives its own expires_at, and keeps it.
create or replace function public.set_bench_expires_at()
returns trigger
language plpgsql
security invoker
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.created_at := now();
    new.expires_at := public.bench_expires_at(new.created_at);
  elsif new.expires_at is null then
    new.expires_at := public.bench_expires_at(coalesce(new.created_at, now()));
  end if;
  return new;
end;
$$;
