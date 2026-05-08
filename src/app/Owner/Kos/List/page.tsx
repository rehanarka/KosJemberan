"use client";

import { DeleteKos, GetOwnerKos, KosItem } from "@/app/services/kos";
import ModalConfirm from "@/components/PopUp/Confirm&Batal";
import OwnerSidebar from "@/components/ownerSidebar";
import { InputanUi } from "@/components/reactBits/placeholders";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

export default function OwnerListKosPage() {
  const [kosList, setKosList] = useState<KosItem[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedKos, setSelectedKos] = useState<KosItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadKos = async () => {
      const { data, error } = await GetOwnerKos();
      setKosList(data);
      if (error) {
        setMessage(error.message || "Data kos belum bisa diambil.");
      }
      setIsLoading(false);
    };

    loadKos();
  }, []);

  const filteredKos = useMemo(() => {
    const keyword = normalizeSearch(searchValue);
    if (!keyword) return kosList;

    return kosList.filter((kos) => {
      const target = normalizeSearch([kos.nama_kos, kos.alamat, kos.kecamatan, kos.kampus_terdekat, kos.jarak_kampus].join(" "));
      return target.includes(keyword);
    });
  }, [kosList, searchValue]);

  const handleDeleteKos = async () => {
    if (!selectedKos) return;

    setIsDeleting(true);
    const { error } = await DeleteKos(selectedKos.id);

    if (error) {
      setMessage(error.message || "Hapus kos gagal.");
      setSelectedKos(null);
      setIsDeleting(false);
      return;
    }

    setKosList((prev) => prev.filter((item) => item.id !== selectedKos.id));
    setMessage(`Kos "${selectedKos.nama_kos}" berhasil dihapus.`);
    setSelectedKos(null);
    setIsDeleting(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 ">
      <section className="flex flex-col gap-6 px-4 py-2 lg:pl-71 lg:pr-6">
        <OwnerSidebar />
        <div className=" flex-1 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">List Kos</h1>
                <p className="mt-2 text-sm text-slate-500">Lihat semua listing kos, cari cepat, lalu edit atau hapus dari satu halaman.</p>
              </div>
              <Link href="/Owner/Kos/Create" className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                + Tambah Kos
              </Link>
            </div>
            <div className="mt-5 max-w-2xl">
              <InputanUi value={searchValue} onValueChange={setSearchValue} className=" px-0" />
            </div>
            {message && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-[#00885D]">{message}</p>}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm max-h-130 overflow-x-hidden overflow-y-auto">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Semua Listing</h2>
              <p className="text-sm text-slate-500">Menampilkan {filteredKos.length} kos.</p>
            </div>

            {isLoading ? (
              <div className="mt-5 space-y-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
                    <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100 sm:w-32"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-5 w-40 animate-pulse rounded-lg bg-slate-100"></div>
                      <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
                      <div className="h-4 w-32 animate-pulse rounded-lg bg-slate-100"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {filteredKos.map((kos) => (
                  <div key={kos.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center">
                    <img src={kos.image || "https://placehold.co/400x300?text=KosJemberan"} alt={kos.nama_kos} onError={(e) => { e.currentTarget.src = "https://placehold.co/400x300?text=KosJemberan"; }} className="h-28 w-full rounded-xl bg-slate-100 object-cover sm:h-24 sm:w-32 sm:shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
                            <span className="text-xs text-slate-400">{kos.kecamatan}</span>
                          </div>
                          <h3 className="mt-3 text-lg font-semibold text-slate-900">{kos.nama_kos}</h3>
                          <p className="mt-1 text-sm text-slate-500">{kos.alamat}</p>
                          <p className="mt-1 text-sm text-slate-500">{kos.jarak_kampus}</p>
                        </div>
                        <p className="text-sm font-bold text-[#00885D] sm:text-base">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 sm:w-32">
                      <Link href={`/Owner/Kos/Edit/${kos.id}`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                        Edit
                      </Link>
                      <button type="button" onClick={() => setSelectedKos(kos)} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50">
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
                {filteredKos.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">Belum ada kos yang cocok dengan pencarian kamu.</div>}
              </div>
            )}
          </div>
        </div>
      </section>

      <ModalConfirm isOpen={Boolean(selectedKos)} title="Hapus Kos" message={selectedKos ? `Yakin ingin menghapus "${selectedKos.nama_kos}"? Cover, foto detail, dan data kos akan ikut terhapus.` : ""} confirmText={isDeleting ? "Menghapus..." : "Ya, hapus"} cancelText="Batal" onClose={() => !isDeleting && setSelectedKos(null)} onConfirm={handleDeleteKos} />
    </main>
  );
}
