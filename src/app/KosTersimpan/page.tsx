"use client";

import { GetSavedKos, SavedKosCardItem, ToggleSaveKos } from "@/app/services/kos";
import Footer from "@/components/footer";
import HeaderInner from "@/components/headerInner";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function KosTersimpanPage() {
  const [savedKos, setSavedKos] = useState<SavedKosCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadSavedKos = async () => {
      const { data, requiresLogin: needLogin, error } = await GetSavedKos();
      setSavedKos(data);
      setRequiresLogin(needLogin);
      if (error) {
        setMessage(error.message || "Data kos tersimpan belum bisa dimuat.");
      }
      setIsLoading(false);
    };

    loadSavedKos();
  }, []);

  const handleRemoveSavedKos = async (kosId: string) => {
    const { isSaved, error } = await ToggleSaveKos(kosId);
    if (error || isSaved) {
      setMessage(error?.message || "Kos tersimpan belum bisa diperbarui.");
      return;
    }

    setSavedKos((prev) => prev.filter((item) => item.id !== kosId));
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderInner />
      <section className="mx-auto w-full max-w-6xl px-4 py-26">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">KosTersimpan</h1>
              <p className="mt-2 text-sm text-slate-500">Kumpulan kos yang pernah kamu tandai untuk dilihat lagi nanti.</p>
            </div>
            <p className="text-sm text-slate-500">Total {savedKos.length} kos tersimpan</p>
          </div>

          {message && <div className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{message}</div>}

          {isLoading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="h-44 w-full animate-pulse bg-slate-100"></div>
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100"></div>
                    <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : requiresLogin ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <h2 className="text-xl font-semibold text-slate-900">Login dulu untuk lihat kos tersimpan</h2>
              <p className="mt-2 text-sm text-slate-500">Setelah masuk, semua kos yang pernah kamu simpan akan muncul di halaman ini.</p>
              <Link href="/Auth/Login?redirect=%2FKosTersimpan" className="mt-5 inline-flex rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                Login Sekarang
              </Link>
            </div>
          ) : savedKos.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <h2 className="text-xl font-semibold text-slate-900">Belum ada kos yang kamu simpan</h2>
              <p className="mt-2 text-sm text-slate-500">Tekan ikon love di halaman detail kos untuk menambahkan ke daftar simpanmu.</p>
              <Link href="/listKos" className="mt-5 inline-flex rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                Cari Kos
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {savedKos.map((kos) => (
                <div key={kos.save_id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <img src={kos.image || "https://placehold.co/400x300?text=KosJemberan"} alt={kos.nama_kos} className="h-44 w-full object-cover" />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
                      <button type="button" onClick={() => handleRemoveSavedKos(kos.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-500 transition hover:-translate-y-0.5 hover:shadow-sm">
                        <Heart size={18} fill="currentColor" />
                      </button>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-slate-900">{kos.nama_kos}</h2>
                    <p className="mt-1 text-sm text-slate-500">{kos.jarak_kampus}</p>
                    <p className="mt-1 text-sm text-slate-500">{kos.alamat}</p>
                    <p className="mt-3 font-bold text-[#00885D]">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
                    <Link href={`/Kos/Detail/${kos.id}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                      Lihat Detail
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
