"use client";

import { GetKos, GetKosById, GetKosPhotos, GetKosVarians, KosItem, KosPhoto, KosVarian } from "@/app/services/kos";
import Footer from "@/components/footer";
import HeaderInner from "@/components/headerInner";
import DetailKosView from "@/components/view/detailKos";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

function formatHargaKos(harga: number, hargaMin?: number, hargaMax?: number) {
  if (hargaMin && hargaMax && hargaMin !== hargaMax) {
    return `Rp ${hargaMin.toLocaleString("id-ID")} - Rp ${hargaMax.toLocaleString("id-ID")}/bulan`;
  }

  return `Rp ${harga.toLocaleString("id-ID")}/bulan`;
}

export default function KosDetailPage() {
  const params = useParams<{ id: string }>();
  const [kos, setKos] = useState<KosItem | null>(null);
  const [photos, setPhotos] = useState<KosPhoto[]>([]);
  const [varians, setVarians] = useState<KosVarian[]>([]);
  const [similarKos, setSimilarKos] = useState<KosItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadKos = async () => {
      if (!params?.id) return;

      const [{ data: kosData, error: kosError }, { data: photoData, error: photoError }, { data: allKos, error: allKosError }, { data: varianData, error: varianError }] = await Promise.all([
        GetKosById(params.id),
        GetKosPhotos(params.id),
        GetKos(),
        GetKosVarians(params.id),
      ]);

      if (kosError) setMessage(kosError.message || "Data kos gagal dimuat.");
      if (photoError) setMessage(photoError.message || "Foto kos gagal dimuat.");
      if (allKosError) setMessage(allKosError.message || "Daftar kos serupa gagal dimuat.");
      if (varianError) setMessage(varianError.message || "Varian kamar gagal dimuat.");

      setKos(kosData);
      setPhotos(photoData);
      setVarians(varianData);
      if (kosData) {
        const similar = allKos.filter((item) => item.id !== kosData.id && (item.kecamatan === kosData.kecamatan || item.kategori_kos === kosData.kategori_kos)).slice(0, 3);
        setSimilarKos(similar);
      }
      setIsLoading(false);
    };

    loadKos();
  }, [params?.id]);

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderInner />
      <section className="mx-auto w-full max-w-6xl px-4 py-26">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-[#00885D]">Beranda</Link>
          <span>/</span>
          <Link href="/listKos" className="hover:text-[#00885D]">List Kos</Link>
          <span>/</span>
          <span className="text-slate-900">{kos?.nama_kos || "Detail Kos"}</span>
        </div>

        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="h-72 w-full animate-pulse bg-slate-100 sm:h-[34rem]"></div>
              <div className="flex gap-3 p-4">
                {[1, 2, 3].map((item) => <div key={item} className="h-20 w-24 animate-pulse rounded-xl bg-slate-100"></div>)}
              </div>
            </div>
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="h-6 w-24 animate-pulse rounded-full bg-slate-100"></div>
              <div className="h-10 w-60 animate-pulse rounded-xl bg-slate-100"></div>
              <div className="h-5 w-full animate-pulse rounded-xl bg-slate-100"></div>
              <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-100"></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100"></div>
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100"></div>
              </div>
              <div className="h-28 w-full animate-pulse rounded-2xl bg-slate-100"></div>
            </div>
          </div>
        ) : kos ? (
          <DetailKosView kos={kos} photos={photos} varians={varians} />
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <h1 className="text-xl font-semibold text-slate-900">Kos tidak ditemukan</h1>
            <p className="mt-2 text-sm text-slate-500">{message || "Data kos yang kamu cari belum tersedia atau sudah dihapus."}</p>
          </div>
        )}

        {message && kos && <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{message}</div>}

        {!isLoading && kos && similarKos.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Kos Serupa</h2>
                <p className="mt-2 text-sm text-slate-500">Beberapa pilihan lain yang mungkin masih cocok dengan area atau tipe kos yang sedang kamu lihat.</p>
              </div>
              <Link href="/listKos" className="w-fit text-sm font-medium text-[#00885D]">Lihat Semua</Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {similarKos.map((item) => (
                <Link key={item.id} href={`/Kos/Detail/${item.id}`} className="flex h-full min-h-[25rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <img src={item.image || "https://placehold.co/400x300?text=KosJemberan"} alt={item.nama_kos} className="h-44 w-full shrink-0 object-cover" />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{item.kategori_kos}</span>
                      <span className="truncate text-xs text-slate-400">{item.kecamatan}</span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-slate-900">{item.nama_kos}</h3>
                    <p className="mt-1 line-clamp-1 min-h-5 text-sm text-slate-500">{item.jarak_kampus}</p>
                    <p className="mt-auto pt-4 text-base font-bold leading-6 text-[#00885D]">{formatHargaKos(item.harga, item.harga_min, item.harga_max)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
