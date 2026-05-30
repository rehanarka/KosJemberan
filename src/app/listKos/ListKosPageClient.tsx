"use client";

import { GetKos, KosItem } from "@/app/services/kos";
import HeaderInner from "@/components/headerInner";
import Footer from "@/components/footer";
import CheckBox from "@/utils/checkBox";
import Slider from "@mui/material/Slider";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

type ListKosPageClientProps = {
  initialSearchValue?: string;
  initialSelectedTypes?: string[];
  initialSelectedFacilities?: string[];
  pageTitle?: string;
  pageDescription?: string;
};

function formatHarga(value: number) {
  if (value >= 1000000) return `${value / 1000000}JT`;
  return `${value / 1000}K`;
}

function formatHargaKos(harga: number, hargaMin?: number, hargaMax?: number) {
  if (hargaMin && hargaMax && hargaMin !== hargaMax) {
    return `Rp ${hargaMin.toLocaleString("id-ID")} - Rp ${hargaMax.toLocaleString("id-ID")}/bulan`;
  }

  return `Rp ${harga.toLocaleString("id-ID")}/bulan`;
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

export default function ListKosPageClient({
  initialSearchValue = "",
  initialSelectedTypes = [],
  initialSelectedFacilities = [],
  pageTitle = "Daftar Kos",
  pageDescription = "Menampilkan pilihan kos di Jember yang bisa kamu saring berdasarkan kebutuhanmu.",
}: ListKosPageClientProps) {
  const tipeKosOptions = ["Putra", "Putri", "Campur"];
  const fasilitasOptions = ["AC", "Kamar Mandi Dalam", "Parkir Mobil", "Free Listrik"];
  const [minimumHarga, setMinimumHarga] = useState(200000);
  const [searchValue, setSearchValue] = useState(initialSearchValue);
  const [selectedTypes, setSelectedTypes] = useState(initialSelectedTypes);
  const [selectedFacilities, setSelectedFacilities] = useState(initialSelectedFacilities);
  const [currentPage, setCurrentPage] = useState(1);
  const [kosList, setKosList] = useState<KosItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [visibleCountMobile, setVisibleCountMobile] = useState(6);

  const normalizedSearch = normalizeSearch(searchValue);

  const filteredKos = kosList.filter((kos) => {
    const facilities = new Set([
      ...kos.fasilitas,
      ...(kos.varian_kamar ?? []).flatMap((varian) => varian.fasilitas),
    ]);
    const matchesHarga = kos.harga >= minimumHarga;
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(kos.kategori_kos);
    const matchesFacilities = selectedFacilities.length === 0 || selectedFacilities.every((facility) => facilities.has(facility));
    const searchableText = normalizeSearch([kos.nama_kos, kos.alamat, kos.kampus_terdekat, kos.kecamatan, kos.jarak_kampus].join(" "));
    const matchesSearch = normalizedSearch === "" || searchableText.includes(normalizedSearch);

    return matchesHarga && matchesType && matchesFacilities && matchesSearch;
  });

  const handleTypeChange = (type: string) => { setSelectedTypes((prev) => prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]); };
  const handleFacilityChange = (facility: string) => { setSelectedFacilities((prev) => prev.includes(facility) ? prev.filter((item) => item !== facility) : [...prev, facility]); };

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
    setVisibleCountMobile(6);
  }, [minimumHarga, searchValue, selectedTypes, selectedFacilities]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1023px)");
    const syncViewport = () => setIsMobile(mediaQuery.matches);

    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);

    return () => {
      mediaQuery.removeEventListener("change", syncViewport);
    };
  }, []);

  const itemsPerPage = 6;
  const totalPages = Math.max(1, Math.ceil(filteredKos.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedKos = filteredKos.slice(startIndex, startIndex + itemsPerPage);
  const mobileKos = filteredKos.slice(0, visibleCountMobile);

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderInner searchValue={searchValue} onSearchChange={setSearchValue} />
      <section className="mx-auto mt-15 grid max-w-6xl gap-6 px-4 py-26 md:mt-0 lg:grid-cols-[280px_1fr]">
        <section className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-2xl bg-slate-50 p-4">
            <h1 className="text-lg font-semibold text-slate-900">Filter Kos</h1>
            <p className="mt-1 text-sm text-slate-500">Pilih tipe, fasilitas penting, dan harga sesuai kebutuhanmu.</p>
          </div>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-700">Tipe Kos</h2>
              <CheckBox options={tipeKosOptions} selectedItems={selectedTypes} onItemChange={handleTypeChange} />
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-700">Fasilitas</h2>
              <CheckBox options={fasilitasOptions} selectedItems={selectedFacilities} onItemChange={handleFacilityChange} />
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="flex justify-between text-sm">
                <h2 className="font-semibold text-slate-700">Harga Dari</h2>
                <p className="text-[#118b62]">/Bulan</p>
              </div>
              <div className="mt-4 px-1">
                <Slider value={minimumHarga} min={200000} max={1000000} step={50000} onChange={(_, value) => setMinimumHarga(value as number)} valueLabelDisplay="off" sx={{ color: "#00885D", px: 0, "& .MuiSlider-thumb": { width: 14, height: 14 }, "& .MuiSlider-rail": { opacity: 0.3 } }} />
              </div>
              <div className="mt-2 flex justify-between text-sm text-slate-600">
                <span>Mulai {formatHarga(minimumHarga)}</span>
                <span>Ke atas</span>
              </div>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{pageTitle}</h1>
              <p className="mt-1 text-sm text-slate-500">{pageDescription}</p>
              <p className="mt-2 text-sm text-slate-500">Menampilkan {filteredKos.length} kos mulai dari {formatHarga(minimumHarga)} per bulan{selectedFacilities.length > 0 ? ` dengan fasilitas ${selectedFacilities.join(", ")}` : ""}.</p>
            </div>
            <div className="hidden lg:flex  shrink-0 items-center gap-2 text-sm sm:justify-end">
              <button onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1} className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                Prev
              </button>
              <span className=" rounded-lg bg-emerald-50 px-3 py-1.5 font-medium text-[#00885D]">
                {currentPage} / {totalPages}
              </span>
              <button onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                Next
              </button>
            </div>
          </div>
          {isLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {(isMobile ? mobileKos : paginatedKos).map((kos, index) => (
                <motion.div
                  key={kos.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="h-full"
                >
                  <Link href={`/Kos/Detail/${kos.id}`} className="flex h-full min-h-[27rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:translate-y-[-4px] hover:cursor-pointer hover:shadow-md">
                    <img src={kos.image} alt={kos.nama_kos} className="h-44 w-full shrink-0 object-cover" />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{kos.kategori_kos}</span>
                        <span className="truncate text-xs text-slate-400">Kos bulanan</span>
                      </div>
                      <h2 className="mt-3 line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-slate-900">{kos.nama_kos}</h2>
                      <p className="mt-1 line-clamp-1 min-h-5 text-sm font-semibold text-slate-500">{kos.jarak_kampus}</p>
                      <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-slate-500">{kos.alamat}</p>
                      <p className="mt-auto pt-4 text-base font-bold leading-6 text-[#00885D]">{formatHargaKos(kos.harga, kos.harga_min, kos.harga_max)}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
          {!isLoading && isMobile && mobileKos.length < filteredKos.length && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCountMobile((prev) => Math.min(prev + 6, filteredKos.length))}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Muat lebih banyak
              </button>
            </div>
          )}
        </section>
      </section>
      <Footer />
    </main>
  );
}
