"use client";

import { KosItem } from "@/app/services/kos";
import Link from "next/link";

type KosCardsProps = {
  activeFilter: string;
  searchValue?: string;
  kosList?: KosItem[];
};

function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .replace(/\bjln\b/g, "jalan")
    .replace(/\bjl\b/g, "jalan")
    .replace(/\bunej\b/g, "universitas jember")
    .replace(/\bpolije\b/g, "politeknik negeri jember")
    .replace(/\s+/g, " ")
    .trim();
}

function formatHargaKos(harga: number, hargaMin?: number, hargaMax?: number) {
  if (hargaMin && hargaMax && hargaMin !== hargaMax) {
    return `Rp ${hargaMin.toLocaleString("id-ID")} - Rp ${hargaMax.toLocaleString("id-ID")}/bulan`;
  }

  return `Rp ${harga.toLocaleString("id-ID")}/bulan`;
}

export default function KosCards({ activeFilter, searchValue = "", kosList = [] }: KosCardsProps) {
  const normalizedSearch = normalizeSearch(searchValue);

  const filteredKos = kosList.filter((kos) => {
    const matchesFilter = activeFilter === "" || [kos.jarak_kampus, kos.kampus_terdekat, kos.kecamatan].join(" ").toLowerCase().includes(activeFilter.toLowerCase());
    const searchableText = normalizeSearch([kos.nama_kos, kos.alamat, kos.kampus_terdekat, kos.kecamatan, kos.jarak_kampus].join(" "));
    const matchesSearch = normalizedSearch === "" || searchableText.includes(normalizedSearch);
    return matchesFilter && matchesSearch;
  }).sort(
  (a, b) =>
    new Date(b.created_at ?? 0).getTime() -
    new Date(a.created_at ?? 0).getTime()
)
  .slice(0,5)
  
  return (
    <div className="mt-6 flex w-full gap-4 overflow-x-auto pb-2 sm:gap-6">
      {filteredKos.map((kos) => (
        <div key={kos.id} className="flex h-[31rem] w-[16.25rem] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:w-[17.8125rem]">
          <img src={kos.image || "https://placehold.co/400x300?text=KosJemberan"} alt={kos.nama_kos} className="h-44 w-full shrink-0 object-cover" />
          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
              <span className="truncate text-xs text-slate-400">Kos bulanan</span>
            </div>
            <h2 className="mt-3 line-clamp-2 min-h-12 text-base font-semibold leading-6 text-slate-900 sm:text-lg">{kos.nama_kos}</h2>
            <p className="mt-1 line-clamp-1 min-h-5 text-sm text-slate-500">{kos.jarak_kampus}</p>
            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">{kos.fasilitas.length > 0 ? kos.fasilitas.slice(0, 3).join(", ") : "Kamar nyaman, akses mudah, dan cocok untuk mahasiswa."}</p>
            <p className="mt-auto pt-3 text-base font-bold leading-6 text-[#00885D]">{formatHargaKos(kos.harga, kos.harga_min, kos.harga_max)}</p>
            <Link href={`/Kos/Detail/${kos.id}`} className="mt-4 block w-full rounded-xl bg-[#00885D] py-2.5 text-center text-sm font-medium text-white hover:cursor-pointer hover:bg-green-700">Lihat Detail</Link>
          </div>
        </div>
      ))}
      {filteredKos.length === 0 && <div className="w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-slate-500">Belum ada data kos yang anda cari.</div>}
    </div>
  );
}
