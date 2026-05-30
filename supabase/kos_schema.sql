create table if not exists public.kos (
  id uuid primary key default gen_random_uuid(),
  pemilik_id uuid references public.profiles(id) on delete set null,
  status_listing text not null default 'aktif' check (status_listing in ('aktif', 'nonaktif')),
  nama_kos text not null,
  kategori_kos text not null check (kategori_kos in ('Putra', 'Putri', 'Campur')),
  harga integer not null check (harga > 0),
  jarak_kampus text not null,
  alamat text not null,
  kampus_terdekat text not null,
  kecamatan text not null,
  fasilitas text[] default '{}',
  image_url text,
  created_at timestamp with time zone default now()
);

create index if not exists kos_pemilik_id_idx on public.kos(pemilik_id);
create index if not exists kos_status_listing_idx on public.kos(status_listing);
create index if not exists kos_kategori_idx on public.kos(kategori_kos);
create index if not exists kos_kecamatan_idx on public.kos(kecamatan);
create index if not exists kos_kampus_terdekat_idx on public.kos(kampus_terdekat);

create table if not exists public.kos_varian (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete cascade,
  nama_varian text not null,
  harga integer not null check (harga > 0),
  fasilitas text[] default '{}',
  image_url text,
  image_urls text[] default '{}',
  urutan integer default 1,
  created_at timestamp with time zone default now()
);

create index if not exists kos_varian_kos_id_idx on public.kos_varian(kos_id);
create index if not exists kos_varian_harga_idx on public.kos_varian(harga);
