"use client";

import { KosItem } from "@/app/services/kos";
import { motion } from "motion/react";

type PlaceCardsProps = {
  kosList?: KosItem[];
};

export default function PlaceCards({ kosList = [] }: PlaceCardsProps) {
  const placeCard = Object.values(
    kosList.reduce((acc, kos) => {
      if (!acc[kos.kecamatan]) {
        acc[kos.kecamatan] = { id: kos.kecamatan, wilayah: kos.kecamatan, deskripsi: `Area ${kos.kecamatan} punya akses kos dekat ${kos.kampus_terdekat} dan cocok untuk mahasiswa yang cari lokasi strategis.`, foto: kos.image || "https://placehold.co/400x300?text=KosJemberan", jumlah: 0 };
      }
      acc[kos.kecamatan].jumlah += 1;
      return acc;
    }, {} as Record<string, { id: string; wilayah: string; deskripsi: string; foto: string; jumlah: number }>)
  ).sort((a, b) => b.jumlah - a.jumlah).slice(0, 3);

  return (
    <motion.div className="my-12 flex gap-6 overflow-x-auto pb-2 md:mx-auto md:justify-center" initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ duration: 1 }} viewport={{ once: true, amount: 0.3 }}>
      {placeCard.map((place) => (
        <div className="relative h-68 min-w-70 overflow-hidden rounded-2xl md:min-w-0 md:w-90" key={place.id}>
          <img src={place.foto} alt={place.wilayah} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bottom-0 bg-linear-to-t from-black/70 via-black/25 to-transparent"></div>
          <div className="absolute bottom-0 p-5">
            <h1 className="text-lg font-semibold text-white">{place.wilayah}</h1>
            <p className="mt-2 text-sm leading-6 text-white/90">{place.deskripsi}</p>
          </div>
        </div>
      ))}
      {placeCard.length === 0 && <div className="w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-slate-500">Belum ada area populer untuk ditampilkan.</div>}
    </motion.div>
  );
}
