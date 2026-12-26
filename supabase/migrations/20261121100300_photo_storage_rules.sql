-- Rules for the photo bucket. Safe to run again.
--
-- Only JPEG files up to 2 MB (the app shrinks every photo to about 1280 px before uploading).
-- A signed-in user can only upload into their OWN folder: "<user id>/<file>.jpg". Nobody can delete or replace a
-- file through the API (a cleanup job will remove files whose bench is gone).

update storage.buckets
set allowed_mime_types = array['image/jpeg'], file_size_limit = 2097152
where id = 'item-photos';

drop policy if exists "photos insert" on storage.objects;
drop policy if exists "photos delete" on storage.objects;
create policy "photos insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);
