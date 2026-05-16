create table if not exists public.pembayaran_kos (
  id uuid primary key default gen_random_uuid(),
  kos_id uuid not null references public.kos(id) on delete cascade,
  periode_label text,
  tanggal_jatuh_tempo date,
  tanggal_pembayaran date,
  tipe_pembayaran text check (tipe_pembayaran in ('Bulanan', 'Tahunan', 'DP', 'Trial', 'Lainnya')),
  nominal_pembayaran integer check (nominal_pembayaran is null or nominal_pembayaran >= 0),
  status_pembayaran text not null default 'Belum' check (status_pembayaran in ('Belum', 'Sudah', 'Terlambat')),
  catatan text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create unique index if not exists pembayaran_kos_kos_id_unique_idx on public.pembayaran_kos(kos_id);
create index if not exists pembayaran_kos_kos_id_idx on public.pembayaran_kos(kos_id);
create index if not exists pembayaran_kos_tanggal_jatuh_tempo_idx on public.pembayaran_kos(tanggal_jatuh_tempo);
create index if not exists pembayaran_kos_status_idx on public.pembayaran_kos(status_pembayaran);

create or replace function public.set_pembayaran_kos_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pembayaran_kos_set_updated_at on public.pembayaran_kos;
create trigger pembayaran_kos_set_updated_at
before update on public.pembayaran_kos
for each row
execute function public.set_pembayaran_kos_updated_at();

alter table public.pembayaran_kos enable row level security;

drop policy if exists "authenticated can view pembayaran kos" on public.pembayaran_kos;
drop policy if exists "authenticated can insert pembayaran kos" on public.pembayaran_kos;
drop policy if exists "authenticated can update pembayaran kos" on public.pembayaran_kos;
drop policy if exists "authenticated can delete pembayaran kos" on public.pembayaran_kos;

create policy "authenticated can view pembayaran kos"
on public.pembayaran_kos
for select
to authenticated
using (true);

create policy "authenticated can insert pembayaran kos"
on public.pembayaran_kos
for insert
to authenticated
with check (true);

create policy "authenticated can update pembayaran kos"
on public.pembayaran_kos
for update
to authenticated
using (true)
with check (true);

create policy "authenticated can delete pembayaran kos"
on public.pembayaran_kos
for delete
to authenticated
using (true);
