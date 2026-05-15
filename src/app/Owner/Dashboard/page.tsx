"use client";

import { DeleteKos, GetOwnerKos, KosItem } from "@/app/services/kos";
import ModalConfirm from "@/components/PopUp/Confirm&Batal";
import OwnerSidebar from "@/components/ownerSidebar";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function OwnerDashboardPage() {
  const [kosList, setKosList] = useState<KosItem[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedKos, setSelectedKos] = useState<KosItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadOwnerKos = async () => {
      const { data, error } = await GetOwnerKos();
      setKosList(data);
      if (error) {
        setMessage(error.message || "Data kos owner belum bisa diambil.");
      }
      setIsLoading(false);
    };
    loadOwnerKos();
  }, []);

  const kosAktifList = kosList.filter((kos) => kos.status_listing !== "nonaktif");
  const kosAktif = kosAktifList.length;
  const rataHarga = kosAktifList.length > 0 ? Math.round(kosAktifList.reduce((total, kos) => total + kos.harga, 0) / kosAktifList.length) : 0;
  const areaTerbanyak = kosAktifList.length > 0 ? Object.entries(kosAktifList.reduce((acc, kos) => {
    acc[kos.kecamatan] = (acc[kos.kecamatan] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-" : "-";

  const handleDeleteKos = async () => {
    if (!selectedKos) return;

    setIsDeleting(true);
    const { error } = await DeleteKos(selectedKos.id);

    if (error) {
      setMessage(error.message || "Hapus kos gagal.");
      setIsDeleting(false);
      setSelectedKos(null);
      return;
    }

    setKosList((prev) => prev.filter((item) => item.id !== selectedKos.id));
    setMessage(`Kos "${selectedKos.nama_kos}" berhasil dihapus.`);
    setIsDeleting(false);
    setSelectedKos(null);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="flex flex-col gap-6 px-4 py-2 lg:pl-[284px] lg:pr-6">
        <OwnerSidebar />
        <div className="flex-1 space-y-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">Dashboard Owner</h1>
                <p className="mt-2 text-sm text-slate-500">Pantau listing kos, permintaan masuk, dan data utama akun owner di sini.</p>
              </div>
              <Link href="/Owner/Kos/Create" className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                + Tambah Kos
              </Link>
            </div>
            {message && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{message}</p>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Kos</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{kosAktif}</h2>
              <p className="mt-2 text-xs text-slate-400">Jumlah kos yang sudah terdaftar</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Area Terbanyak</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{areaTerbanyak}</h2>
              <p className="mt-2 text-xs text-slate-400">Kecamatan dengan listing terbanyak</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Rata-rata Harga</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{rataHarga > 0 ? `Rp ${rataHarga.toLocaleString("id-ID")}` : "-"}</h2>
              <p className="mt-2 text-xs text-slate-400">Rata-rata harga listing kos</p>
            </div>
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Kos Terbaru</h2>
                <Link href="/Owner/Kos/List" className="text-sm font-medium text-[#00885D]">Lihat Semua</Link>
              </div>
              <div className="mt-5 space-y-4">
                {isLoading ? (
                  [1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center gap-4 rounded-xl border border-slate-200 p-3">
                      <div className="h-20 w-28 shrink-0 animate-pulse rounded-lg bg-slate-100"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-100"></div>
                        <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
                        <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-100"></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    {kosAktifList.slice(0, 3).map((kos) => (
                      <div key={kos.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center">
                        <img src={kos.image || "https://placehold.co/400x300?text=KosJemberan"} alt={kos.nama_kos} onError={(e) => { e.currentTarget.src = "https://placehold.co/400x300?text=KosJemberan"; }} className="h-20 w-28 shrink-0 rounded-lg bg-slate-100 object-cover" />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-semibold text-slate-900">{kos.nama_kos}</h3>
                          <p className="mt-1 text-sm text-slate-500">{kos.alamat}</p>
                          <p className="mt-1 text-sm font-medium text-[#00885D]">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
                        </div>
                      </div>
                    ))}
                    {kosAktifList.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 text-center">Belum ada kos aktif yang tersimpan untuk akun owner ini.</div>}
                  </>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Langkah Cepat</h2>
              <div className="mt-5 space-y-3">
                <Link href="/Owner/Kos/Create" className="block rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Tambah data kos baru
                </Link>
                <Link href="/Owner/Kos/List" className="block rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Lihat semua kos
                </Link>
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-[#00885D]">
                  Kalau ada pemilik kos baru yang ingin masuk, arahkan mereka untuk hubungi admin lewat WhatsApp agar datanya bisa dicek dulu.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ModalConfirm isOpen={Boolean(selectedKos)} title="Hapus Kos" message={selectedKos ? `Yakin ingin menghapus "${selectedKos.nama_kos}"? Cover, foto detail, dan data kos akan ikut terhapus.` : ""} confirmText={isDeleting ? "Menghapus..." : "Ya, hapus"} cancelText="Batal" onClose={() => !isDeleting && setSelectedKos(null)} onConfirm={handleDeleteKos} />
    </main>
  );
}
