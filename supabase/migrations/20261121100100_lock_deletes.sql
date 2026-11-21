-- Nobody can delete benches directly any more. Safe to run again.
--
-- Until now the public (publishable) key was enough to delete EVERY bench with one request. From now on a bench is
-- removed only by take_bench / report_missing / replace_bench (see bench_rpc.sql), which check who asks and how often.

drop policy if exists "items delete" on public.items;
revoke delete on public.items from anon, authenticated;
