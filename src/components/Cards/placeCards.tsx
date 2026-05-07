"use client";

import { motion } from "motion/react";

const placeCard = [
  {
    id: "1",
    wilayah: "Tegal Boto",
    deskripsi: "Wilayah dekat dengan kampus UNEJ dan ramai jadi pilihan mahasiswa baru setiap semester.",
    foto: "https://1.bp.blogspot.com/-gfEsKC3IcUs/XwXL3ra3q8I/AAAAAAAAACY/Gyh0ntwMNgAyJy_3eevcXG9rNOFeZiYGACK4BGAsYHg/s800/Mari-Mengenal-Universitas-Jember-Kampus-Elit-Lainnya-di-Jawa-Timur.jpg",
  },
  {
    id: "2",
    wilayah: "Sumbersari",
    deskripsi: "Akses ke kampus, tempat makan, dan kebutuhan harian cukup lengkap untuk anak kos.",
    foto: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgT34-HP_IzbLXN_bQcLSPc8qIFoWBIt7nH7tnaKhf9B6YSebuW0ZtCzSSjpREXk8h1sEqIx7jFI3En_rFrZtOh7W2ULXVn-EMzU2MS4RujwyH0bWSqU5eolnhuLUhgGHuxpyA0NVdkaSRL/s1600/WhatsApp+Image+2019-08-23+at+12.40.07+PM+%25281%2529.jpeg",
  },
  {
    id: "3",
    wilayah: "Kaliwates",
    deskripsi: "Cocok buat yang cari area strategis dengan akses mudah ke pusat kota dan kampus.",
    foto: "https://www.indoplaces.com/foto/region/lippo-plaza-jember.jpg",
  },
];

export default function PlaceCards() {
  return (
    <motion.div className="my-10 flex gap-4 overflow-x-auto pb-2 md:mx-auto md:justify-center md:gap-6" initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ duration: 1 }} viewport={{ once: true, amount: 0.3 }}>
      {placeCard.map((place) => (
        <div className="relative h-64 min-w-[16.5rem] overflow-hidden rounded-2xl sm:min-w-[18rem] md:h-68 md:min-w-0 md:w-90" key={place.id}>
          <img src={place.foto} alt={place.wilayah} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bottom-0 bg-linear-to-t from-black/70 via-black/25 to-transparent"></div>
          <div className="absolute bottom-0 p-4 md:p-5">
            <h1 className="text-lg font-semibold text-white">{place.wilayah}</h1>
            <p className="mt-2 text-sm leading-6 text-white/90">{place.deskripsi}</p>
          </div>
        </div>
      ))}
    </motion.div>
  );
}
