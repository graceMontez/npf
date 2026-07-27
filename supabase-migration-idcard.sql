-- 1. Add the new ID card fields to profiles (all nullable/optional)
alter table profiles
  add column if not exists program_of_study text,
  add column if not exists index_number text,
  add column if not exists residence text,
  add column if not exists level_of_study text,
  add column if not exists contact_number text,
  add column if not exists photo_url text;

-- 2. Create a public storage bucket for profile photos
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- 3. Allow anyone to view avatar images (bucket is public, this makes reads work cleanly)
create policy "Avatar images are publicly accessible"
on storage.objects for select
using ( bucket_id = 'avatars' );

-- 4. Allow a signed-in user to upload only into their own folder (named by their user id)
create policy "Users can upload their own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- 5. Allow a signed-in user to overwrite/update only their own avatar
create policy "Users can update their own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);
