create table if not exists public.savekos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kos_id uuid not null references public.kos(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique (user_id, kos_id)
);

alter table public.savekos enable row level security;

drop policy if exists "authenticated can view own savekos" on public.savekos;
drop policy if exists "authenticated can insert own savekos" on public.savekos;
drop policy if exists "authenticated can delete own savekos" on public.savekos;

create policy "authenticated can view own savekos"
on public.savekos
for select
to authenticated
using (auth.uid() = user_id);

create policy "authenticated can insert own savekos"
on public.savekos
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "authenticated can delete own savekos"
on public.savekos
for delete
to authenticated
using (auth.uid() = user_id);
