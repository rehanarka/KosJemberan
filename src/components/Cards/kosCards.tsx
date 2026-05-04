"use client";

type KosCardsProps = {
  activeFilter: string;
  searchValue?: string;
};

export const kosList = [
  {
    id: "1",
    nama_kos: "Kos Putra Arvin",
    kategori_kos: "Putra",
    harga: 750000,
    jarak_kampus: "6 menit dari UNEJ",
    alamat: "Jalan Jawa No. 12, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-putra-arvin/400/300"
  },
  {
    id: "2",
    nama_kos: "Kos Putri Melati",
    kategori_kos: "Putri",
    harga: 850000,
    jarak_kampus: "4 menit dari UNEJ",
    alamat: "Jalan Kalimantan No. 8, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-putri-melati/400/300"
  },
  {
    id: "3",
    nama_kos: "Kos Campur Sumbersari",
    kategori_kos: "Campur",
    harga: 1200000,
    jarak_kampus: "7 menit dari UNEJ",
    alamat: "Jalan Jawa Gang 2, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-campur-sumbersari/400/300"
  },
  {
    id: "4",
    nama_kos: "Kos Putra Tegal Boto",
    kategori_kos: "Putra",
    harga: 650000,
    jarak_kampus: "5 menit dari UNEJ",
    alamat: "Jalan Tegal Boto No. 5, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-putra-tegal-boto/400/300"
  },
  {
    id: "5",
    nama_kos: "Kos Putri Asri",
    kategori_kos: "Putri",
    harga: 900000,
    jarak_kampus: "8 menit dari Polije",
    alamat: "Jalan Mastrip No. 21, Patrang, Jember",
    kampus_terdekat: "Politeknik Negeri Jember",
    kecamatan: "Patrang",
    image: "https://picsum.photos/seed/kos-putri-asri/400/300"
  },
  {
    id: "6",
    nama_kos: "Kos Campur Kaliwates",
    kategori_kos: "Campur",
    harga: 1300000,
    jarak_kampus: "10 menit dari Polije",
    alamat: "Jalan Gajah Mada No. 30, Kaliwates, Jember",
    kampus_terdekat: "Politeknik Negeri Jember",
    kecamatan: "Kaliwates",
    image: "https://picsum.photos/seed/kos-campur-kaliwates/400/300"
  },
  {
    id: "7",
    nama_kos: "Kos Putra Patrang",
    kategori_kos: "Putra",
    harga: 700000,
    jarak_kampus: "9 menit dari UNEJ",
    alamat: "Jalan PB Sudirman No. 17, Patrang, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Patrang",
    image: "https://picsum.photos/seed/kos-putra-patrang/400/300"
  },
  {
    id: "8",
    nama_kos: "Kos Putri Mawar",
    kategori_kos: "Putri",
    harga: 950000,
    jarak_kampus: "3 menit dari UNEJ",
    alamat: "Jalan Jawa Timur No. 4, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-putri-mawar/400/300"
  },
  {
    id: "9",
    nama_kos: "Kos Campur Harmoni",
    kategori_kos: "Campur",
    harga: 1100000,
    jarak_kampus: "6 menit dari Polije",
    alamat: "Jalan Karimata No. 10, Kaliwates, Jember",
    kampus_terdekat: "Politeknik Negeri Jember",
    kecamatan: "Kaliwates",
    image: "https://picsum.photos/seed/kos-campur-harmoni/400/300"
  },
  {
    id: "10",
    nama_kos: "Kos Putra Jaya",
    kategori_kos: "Putra",
    harga: 800000,
    jarak_kampus: "5 menit dari UNEJ",
    alamat: "Jalan Riau No. 9, Sumbersari, Jember",
    kampus_terdekat: "Universitas Jember",
    kecamatan: "Sumbersari",
    image: "https://picsum.photos/seed/kos-putra-jaya/400/300"
  }
];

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

export default function KosCards({ activeFilter, searchValue = "" }: KosCardsProps) {
  const normalizedSearch = normalizeSearch(searchValue);
  const kosNormal = kosList.map

  const filteredKos = kosList.filter((kos) => {
    const matchesFilter = 
    !normalizeSearch ||  kos.jarak_kampus.toLowerCase().includes(activeFilter.toLowerCase());
    const searchableText = normalizeSearch([kos.nama_kos, kos.alamat, kos.kampus_terdekat, kos.kecamatan, kos.jarak_kampus].join(" "));
    const matchesSearch = normalizedSearch === "" || searchableText.includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="mt-6 flex w-full gap-6 overflow-x-auto pb-2">
      {filteredKos.map((kos) => (
        <div key={kos.id} className="w-71.25 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <img src={kos.image} alt={kos.nama_kos} className="h-44 w-full object-cover" />
          <div className="p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
              <span className="text-xs text-slate-400">Kos bulanan</span>
            </div>
            <h2 className="mt-3 text-lg font-semibold leading-6 text-slate-900">{kos.nama_kos}</h2>
            <p className="mt-1 text-sm text-slate-500">{kos.jarak_kampus}</p>
            <p className="mt-2 text-sm text-slate-600">Kamar nyaman, akses mudah, dan cocok untuk mahasiswa.</p>
            <p className="mt-3 font-bold text-[#00885D]">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
            <button className="mt-4 w-full rounded-xl bg-[#00885D] py-2.5 text-sm font-medium text-white hover:cursor-pointer hover:bg-green-700">
              Lihat Detail
            </button>
          </div>
        </div>
      ))}

      {filteredKos.length === 0 && (
        <div className="w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-slate-500">Belum ada data kos yang anda cari.</div>
      )}
    </div>
  );
}
