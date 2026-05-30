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
  urutan integer default 1,
  created_at timestamp with time zone default now()
);

create index if not exists kos_varian_kos_id_idx on public.kos_varian(kos_id);
create index if not exists kos_varian_harga_idx on public.kos_varian(harga);

insert into public.kos (
  nama_kos,
  kategori_kos,
  harga,
  jarak_kampus,
  alamat,
  kampus_terdekat,
  kecamatan,
  fasilitas,
  image_url
)
values
  ('Kos Putra Arvin', 'Putra', 750000, '6 menit dari UNEJ', 'Jalan Jawa No. 12, Sumbersari, Jember', 'Universitas Jember', 'Sumbersari', '{"WiFi","Kasur","Lemari"}', 'https://picsum.photos/seed/kos-putra-arvin/400/300'),
  ('Kos Putri Melati', 'Putri', 850000, '4 menit dari UNEJ', 'Jalan Kalimantan No. 8, Sumbersari, Jember', 'Universitas Jember', 'Sumbersari', '{"WiFi","Kamar Mandi Dalam","Meja Belajar"}', 'https://picsum.photos/seed/kos-putri-melati/400/300'),
  ('Kos Campur Kaliwates', 'Campur', 1300000, '10 menit dari Polije', 'Jalan Gajah Mada No. 30, Kaliwates, Jember', 'Politeknik Negeri Jember', 'Kaliwates', '{"WiFi","Parkir Mobil","Dapur Pribadi"}', 'https://picsum.photos/seed/kos-campur-kaliwates/400/300');
