-- Who posted a bench, and what a bench row may contain. Safe to run again.
--
-- Every visitor is signed in anonymously (Supabase "Anonymous Sign-ins"): no account, but a stable user id.
-- Posting needs that session, and the bench remembers the id in `created_by`. That is what lets the next
-- migrations stop everyone from deleting everything: only the functions in bench_rpc.sql may remove a bench.

alter table public.items add column if not exists created_by uuid default auth.uid();

-- Only a signed-in (anonymous or not) user can post, and only as themselves
drop policy if exists "items insert" on public.items;
create policy "items insert" on public.items
  for insert to authenticated with check (created_by = auth.uid());

-- A photo can only point at our own storage bucket, not at any address on the internet.
-- NOT VALID: checked for every new or changed row, without re-checking old rows.
alter table public.items drop constraint if exists items_photo_in_bucket;
alter table public.items add constraint items_photo_in_bucket
  check (photo_url is null or photo_url like '%/storage/v1/object/public/item-photos/%') not valid;

-- The app limits the description to 500 characters; the database now does too
alter table public.items drop constraint if exists items_description_len;
alter table public.items add constraint items_description_len
  check (description is null or char_length(description) <= 500) not valid;
