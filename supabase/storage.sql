insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'pattern-atlas-media',
  'pattern-atlas-media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Pattern Atlas media public read"
  on storage.objects;

create policy "Pattern Atlas media public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'pattern-atlas-media');

drop policy if exists "Pattern Atlas media anonymous upload"
  on storage.objects;

create policy "Pattern Atlas media anonymous upload"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'pattern-atlas-media');

drop policy if exists "Pattern Atlas media anonymous update"
  on storage.objects;

create policy "Pattern Atlas media anonymous update"
on storage.objects
for update
to anon, authenticated
using (bucket_id = 'pattern-atlas-media')
with check (bucket_id = 'pattern-atlas-media');

drop policy if exists "Pattern Atlas media anonymous delete"
  on storage.objects;

create policy "Pattern Atlas media anonymous delete"
on storage.objects
for delete
to anon, authenticated
using (bucket_id = 'pattern-atlas-media');
