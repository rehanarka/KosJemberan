"use client";

import { useState } from "react";
import SplitText from "@/components/reactBits/SplitText";
import TextType from "@/components/reactBits/TextType";
import { InputanUi } from "@/components/reactBits/placeholders";
import KosCards, { kosList } from "@/components/Cards/kosCards";
import PlaceCards from "@/components/Cards/placeCards";
import Link from "next/link";
import Header from "@/components/header"
import Footer from "@/components/footer";

export default function Home() {
  const filterButtons = ["UNEJ", "Polije", "Unmuh", "UIN Khas", "Patrang"];
  const [activeFilter, setActiveFilter] = useState("");
  const [searchValue, setSearchValue] = useState("")

  return (
    <main className="min-h-screen bg-slate-50">
      <Header/>
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-16 text-center sm:py-20 mt-10">
        <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-[#00885D]">
          Platform pencarian kos area Jember
        </span>
        <SplitText text="Cari kosan di Jember tanpa ribet." className="mt-6 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl" splitType="lines" />
        <TextType text={["Temukan kos idaman sesuai dengan keinginan anda."]} typingSpeed={30} pauseDuration={1500} showCursor cursorCharacter="|" loop={false} className="text-gray-400 mb-4"/>
        <InputanUi value={searchValue} onValueChange={setSearchValue} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {filterButtons.map((filterButton) => (
            <button key={filterButton} onClick={() => setActiveFilter(prev => (prev === filterButton ? "" : filterButton))} className={`rounded-full px-5 py-2 text-sm transition ${activeFilter === filterButton ? "bg-[#00885D] text-white hover:cursor-pointer hover:bg-green-600" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:cursor-pointer hover:bg-slate-100"}`}>
              {filterButton}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16">
        <div className="rounded-3xl bg-white px-5 py-6 shadow-sm sm:px-6 sm:py-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Kos Terbaru</h1>
              <p className="mt-1 text-sm text-slate-600">Pilihan kos yang sedang banyak dicari di daerah Jember</p>
            </div>
            <Link href={searchValue.trim() ? `/listKos?search=${encodeURIComponent(searchValue)}` : "/listKos"} className="text-[#00885D] text-sm border-b pb-1 border-[#00885D]">Lihat Semua Kos</Link>
          </div>
          <KosCards activeFilter={activeFilter} searchValue={searchValue} />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">Informasi Area Populer Mahasiswa</h1>
          <p className="mt-2 text-sm text-slate-600">Beberapa area yang sering jadi pilihan mahasiswa saat mencari kos di Jember.</p>
        </div>
        <PlaceCards />
      </section>
      <Footer/>
    </main>
  );
}
