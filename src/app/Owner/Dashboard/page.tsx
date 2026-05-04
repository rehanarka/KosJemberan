"use client";

import OwnerSidebar from "@/components/ownerSidebar";
import Link from "next/link";
import { kosList } from "@/components/Cards/kosCards";

export default function OwnerDashboardPage() {
  const kosAktif = kosList.length;
  const requestBaru = 4;
  const rataHarga = Math.round(kosList.reduce((total, kos) => total + kos.harga, 0) / kosList.length);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-28">
      <section className="mx-auto flex max-w-6xl gap-6">
        <OwnerSidebar />
        <div className="flex-1 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">Dashboard Owner</h1>
                <p className="mt-2 text-sm text-slate-500">Pantau listing kos, permintaan masuk, dan data utama akun owner di sini.</p>
              </div>
              <Link href="/Owner/Kos/Create" className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                + Tambah Kos
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Kos</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{kosAktif}</h2>
              <p className="mt-2 text-xs text-slate-400">Jumlah kos yang sudah terdaftar</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Permintaan Baru</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{requestBaru}</h2>
              <p className="mt-2 text-xs text-slate-400">Butuh tindak lanjut hari ini</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Rata-rata Harga</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">Rp {rataHarga.toLocaleString("id-ID")}</h2>
              <p className="mt-2 text-xs text-slate-400">Rata-rata harga listing kos</p>
            </div>
          </div>
          <div className="grid grid-cols-[1.3fr_1fr] gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Kos Terbaru</h2>
                <Link href="/Owner/Kos/Create" className="text-sm font-medium text-[#00885D]">Tambah Baru</Link>
              </div>
              <div className="mt-5 space-y-4">
                {kosList.slice(0, 3).map((kos) => (
                  <div key={kos.id} className="flex items-center gap-4 rounded-xl border border-slate-200 p-3">
                    <img src={kos.image} alt={kos.nama_kos} className="h-18 w-24 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-slate-900">{kos.nama_kos}</h3>
                      <p className="mt-1 text-sm text-slate-500">{kos.alamat}</p>
                      <p className="mt-1 text-sm font-medium text-[#00885D]">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Langkah Cepat</h2>
              <div className="mt-5 space-y-3">
                <Link href="/Owner/Kos/Create" className="block rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Tambah data kos baru
                </Link>
                <Link href="/Owner/Request" className="block rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Cek request calon penyewa
                </Link>
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-[#00885D]">
                  Pastikan data alamat, kampus terdekat, dan harga terisi lengkap sebelum kos dipublikasikan.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
