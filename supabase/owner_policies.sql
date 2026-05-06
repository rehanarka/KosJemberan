alter table public.kos add column if not exists pemilik_id uuid references public.profiles(id) on delete set null;
alter table public.kos add column if not exists image_url text;
alter table public.kos_foto enable row level security;

drop policy if exists "authenticated can insert kos foto" on public.kos_foto;
drop policy if exists "authenticated can view kos foto" on public.kos_foto;
drop policy if exists "public can view kos foto" on public.kos_foto;
drop policy if exists "authenticated can update kos foto" on public.kos_foto;
drop policy if exists "authenticated can delete kos foto" on public.kos_foto;

create policy "authenticated can insert kos foto"
on public.kos_foto
for insert
to authenticated
with check (true);

create policy "public can view kos foto"
on public.kos_foto
for select
to public
using (true);

create policy "authenticated can update kos foto"
on public.kos_foto
for update
to authenticated
using (true)
with check (true);

create policy "authenticated can delete kos foto"
on public.kos_foto
for delete
to authenticated
using (true);

drop policy if exists "authenticated users can upload kos images" on storage.objects;
drop policy if exists "public can view kos images" on storage.objects;
drop policy if exists "owner can update own kos images" on storage.objects;
drop policy if exists "owner can delete own kos images" on storage.objects;

create policy "authenticated users can upload kos images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'gambarKos');

create policy "public can view kos images"
on storage.objects
for select
to public
using (bucket_id = 'gambarKos');

create policy "owner can update own kos images"
on storage.objects
for update
to authenticated
using (bucket_id = 'gambarKos' and owner_id = (select auth.uid()))
with check (bucket_id = 'gambarKos' and owner_id = (select auth.uid()));

create policy "owner can delete own kos images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'gambarKos' and owner_id = (select auth.uid()));
