"use client";

import { GetSaveKosStatus, KosItem, KosPhoto, KosVarian, ToggleSaveKos } from "@/app/services/kos";
import ModalConfirm from "@/components/PopUp/Confirm&Batal";
import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type DetailKosViewProps = {
  kos: KosItem;
  photos: KosPhoto[];
  varians: KosVarian[];
};

export default function DetailKosView({ kos, photos, varians }: DetailKosViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const [openLoginModal, setOpenLoginModal] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const gallery = useMemo(() => {
    const detailPhotos = photos.map((photo) => photo.image_url).filter(Boolean);
    return [kos.image, ...detailPhotos].filter(Boolean);
  }, [kos.image, photos]);

  const activeImage = gallery[currentIndex] || "https://placehold.co/800x600?text=KosJemberan";

  useEffect(() => {
    const loadSaveStatus = async () => {
      const { isSaved: nextSaved, requiresLogin, error } = await GetSaveKosStatus(kos.id);
      if (requiresLogin || error) {
        setIsSaved(false);
        return;
      }
      setIsSaved(nextSaved);
    };

    loadSaveStatus();
  }, [kos.id]);

  const handleToggleSave = async () => {
    setIsSaveLoading(true);
    const { isSaved: nextSaved, requiresLogin, error } = await ToggleSaveKos(kos.id);

    if (requiresLogin) {
      setOpenLoginModal(true);
      setIsSaveLoading(false);
      return;
    }

    if (error) {
      console.log(error.message);
      setIsSaveLoading(false);
      return;
    }

    setIsSaved(nextSaved);
    setIsSaveLoading(false);
  };

  const handleGoToLogin = () => {
    router.push(`/Auth/Login?redirect=${encodeURIComponent(pathname)}`);
  };

  const hargaUtama = kos.harga_min && kos.harga_max && kos.harga_min !== kos.harga_max
    ? `Rp ${kos.harga_min.toLocaleString("id-ID")} - Rp ${kos.harga_max.toLocaleString("id-ID")}/bulan`
    : `Rp ${kos.harga.toLocaleString("id-ID")}/bulan`;

  return (
    <>
    <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative flex h-72 items-center justify-center bg-slate-100 sm:h-84 lg:h-[34rem]">
          <AnimatePresence mode="wait">
            <motion.img key={activeImage} src={activeImage} alt={kos.nama_kos} initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} exit={{ opacity: 0.35 }} transition={{ duration: 0.25 }} className="h-full w-full object-cover" />
          </AnimatePresence>
          {gallery.length > 1 && (
            <>
              <button type="button" aria-label="Lihat foto sebelumnya" onClick={() => setCurrentIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1))} className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-semibold text-slate-700 shadow-sm sm:h-10 sm:w-10">
                {"<"}
              </button>
              <button type="button" aria-label="Lihat foto berikutnya" onClick={() => setCurrentIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1))} className="absolute right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-semibold text-slate-700 shadow-sm sm:h-10 sm:w-10">
                {">"}
              </button>
            </>
          )}
        </div>
        <div className="flex gap-3 overflow-x-auto border-t border-slate-100 bg-white p-4">
          {gallery.map((image, index) => (
            <button type="button" aria-label={`Lihat foto ${index + 1}`} key={`${image}-${index}`} onClick={() => setCurrentIndex(index)} className={`shrink-0 overflow-hidden rounded-xl border ${currentIndex === index ? "border-[#00885D]" : "border-slate-200"}`}>
              <img src={image} alt={`Foto ${index + 1}`} className="h-18 w-22 object-cover sm:h-20 sm:w-24" />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
            <button type="button" aria-label={isSaved ? "Hapus kos dari simpanan" : "Simpan kos"} disabled={isSaveLoading} onClick={handleToggleSave} className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition ${isSaved ? "border-rose-200 bg-rose-50 text-rose-500" : "border-slate-200 bg-white text-slate-400"} ${isSaveLoading ? "opacity-60" : "hover:-translate-y-0.5 hover:shadow-sm"}`}>
              <Heart size={19} fill={isSaved ? "currentColor" : "none"} />
            </button>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">{kos.nama_kos}</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">{kos.alamat}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Harga Sewa</p>
          <p className="mt-1 text-xl font-bold text-[#00885D] sm:text-2xl">{hargaUtama}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Jarak Kampus</p>
            <p className="mt-1 font-semibold text-slate-900">{kos.jarak_kampus}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Kampus Terdekat</p>
            <p className="mt-1 font-semibold text-slate-900">{kos.kampus_terdekat}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Fasilitas</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {kos.fasilitas.length > 0 ? kos.fasilitas.map((item) => (
              <span key={item} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-[#00885D]">{item}</span>
            )) : <p className="text-sm text-slate-500">Fasilitas belum tersedia.</p>}
          </div>
        </div>
        {varians.length > 0 && (
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Varian Kamar</p>
            <div className="mt-3 space-y-3">
              {varians.map((varian, index) => (
                <div key={varian.id ?? `${varian.nama_varian}-${index}`} className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    {varian.image_url && (
                      <img src={varian.image_url} alt={varian.nama_varian} className="h-20 w-24 shrink-0 rounded-lg object-cover" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{varian.nama_varian}</p>
                          <p className="mt-1 text-sm font-medium text-[#00885D]">Rp {varian.harga.toLocaleString("id-ID")}/bulan</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {varian.fasilitas.length > 0 ? varian.fasilitas.map((item) => (
                          <span key={`${varian.id ?? index}-${item}`} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">{item}</span>
                        )) : <p className="text-sm text-slate-500">Fasilitas varian belum diatur.</p>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Area</p>
          <p className="mt-1 font-semibold text-slate-900">{kos.kecamatan}, Jember</p>
        </div>
          <a href={kos.kontak_pemilik} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 sm:w-auto hover:-translate-y-1 hover:shadow-green-300  hover:shadow-lg duration-300">
            Hubungi Pemilik
          </a>
      </div>
    </section>
    <ModalConfirm isOpen={openLoginModal} title="Login Dulu" message="Simpan kos hanya bisa dipakai kalau kamu sudah login. Mau lanjut ke halaman login?" confirmText="Login" cancelText="Batal" onClose={() => setOpenLoginModal(false)} onConfirm={handleGoToLogin} />
    </>
  );
}
