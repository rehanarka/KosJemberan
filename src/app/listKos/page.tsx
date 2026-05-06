"use client";

import { GetKos, KosItem } from "@/app/services/kos";
import HeaderInner from "@/components/headerInner";
import Footer from "@/components/footer";
import CheckBox from "@/utils/checkBox";
import Slider from "@mui/material/Slider";
import Link from "next/link";
import { useEffect, useState } from "react";

function formatHarga(value: number) {
  if (value >= 1000000) return `${value / 1000000}JT`;
  return `${value / 1000}K`;
}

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

export default function Tasdda() {
  const [minimumHarga, setMinimumHarga] = useState(300000);
  const [searchValue, setSearchValue] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [kosList, setKosList] = useState<KosItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const normalizedSearch = normalizeSearch(searchValue);

  const filteredKos = kosList.filter((kos) => {
    const matchesHarga = kos.harga >= minimumHarga;
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(kos.kategori_kos);
    const searchableText = normalizeSearch([kos.nama_kos, kos.alamat, kos.kampus_terdekat, kos.kecamatan, kos.jarak_kampus].join(" "));
    const matchesSearch = normalizedSearch === "" || searchableText.includes(normalizedSearch);

    return matchesHarga && matchesType && matchesSearch;
  });

  const handleTypeChange = (type: string) => {setSelectedTypes((prev) => prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]);};

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchValue(params.get("search") ?? "");
  }, []);

  useEffect(() => {
    const loadKos = async () => {
      const { data } = await GetKos();
      setKosList(data);
      setIsLoading(false);
    };
    loadKos();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [minimumHarga, searchValue, selectedTypes]);

  const itemsPerPage = 6;
  const totalPages = Math.max(1, Math.ceil(filteredKos.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedKos = filteredKos.slice(startIndex, startIndex + itemsPerPage);

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderInner searchValue={searchValue} onSearchChange={setSearchValue} />
      <section className="grid grid-cols-[280px_1fr] gap-6 px-4 py-28">
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Filter Kos</h1>
          <p className="mt-1 text-sm text-slate-500">Pilih tipe kos yang kamu cari.</p>
          <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
            <h2 className="mb-3 text-sm text-slate-700 font-semibold">Tipe Kos</h2>
            <CheckBox selectedTypes={selectedTypes} onTypeChange={handleTypeChange} />
            <div className="flex justify-between text-sm">
                <h2 className="font-semibold">Harga Dari</h2>
                <p className="text-[#118b62]">/Bulan</p>
            </div>
            <div className="px-1">
              <Slider value={minimumHarga} min={300000} max={1000000} step={50000} onChange={(_, value) => setMinimumHarga(value as number)} valueLabelDisplay="off" sx={{ color: "#00885D", px: 0, "& .MuiSlider-thumb": { width: 14, height: 14 }, "& .MuiSlider-rail": { opacity: 0.3 } }}/>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Mulai {formatHarga(minimumHarga)}</span>
              <span>Ke atas</span>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">Daftar Kos</h1>
              <p className="mt-1 text-sm text-slate-500">Menampilkan {filteredKos.length} kos mulai dari {formatHarga(minimumHarga)} per bulan.</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <button onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                Prev
              </button>
              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-medium text-[#00885D]">
                {currentPage} / {totalPages}
              </span>
              <button onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                Next
              </button>
            </div>
          </div>
          <div className="mt-4 max-w-lg">
          </div>
          {isLoading ? (
            <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="h-44 w-full animate-pulse bg-slate-100"></div>
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100"></div>
                    <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-5 w-28 animate-pulse rounded-lg bg-slate-100"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3">
              {paginatedKos.map((kos) => (
                <Link key={kos.id} href={`/Kos/Detail/${kos.id}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md hover:cursor-pointer">
                  <img src={kos.image} alt={kos.nama_kos} className="h-44 w-full object-cover" />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
                      <span className="text-xs text-slate-400">Kos bulanan</span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold leading-6 text-slate-900">{kos.nama_kos}</h2>
                    <p className="mt-1 text-sm text-slate-500">{kos.jarak_kampus}</p>
                    <p className="mt-1 text-sm text-slate-500">{kos.alamat}</p>
                    <p className="mt-2 text-sm text-slate-600">Kamar nyaman, akses mudah, dan cocok untuk mahasiswa.</p>
                    <p className="mt-3 font-bold text-[#00885D]">Rp {kos.harga.toLocaleString("id-ID")}/bulan</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {!isLoading && filteredKos.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-slate-500">
              Belum ada kos yang cocok dengan filter kamu.
            </div>
          )}
        </section>
      </section>
      <Footer />
    </main>
  );
}
