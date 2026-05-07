"use client";

import { GetKos, KosItem } from "@/app/services/kos";
import { useEffect, useState } from "react";
import SplitText from "@/components/reactBits/SplitText";
import TextType from "@/components/reactBits/TextType";
import { InputanUi } from "@/components/reactBits/placeholders";
import KosCards from "@/components/Cards/kosCards";
import PlaceCards from "@/components/Cards/placeCards";
import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import {motion} from "motion/react"

export default function Home() {
  const alasanCards = [
    { id: "1", title: "Menjangkau lebih banyak area di Jember", description: "Pilihan kos tidak berhenti di satu kawasan saja. Kamu bisa melihat opsi dari beberapa area di Jember lalu menyesuaikannya dengan kampus, aktivitas, dan budget." },
    { id: "2", title: "Informasi kos lebih ringkas", description: "Harga, jarak kampus, fasilitas, dan area kos ditampilkan lebih cepat terbaca supaya kamu tidak capek buka banyak halaman hanya untuk membandingkan." },
    { id: "3", title: "Cocok buat bandingkan banyak pilihan", description: "Dari kos dekat kampus sampai kos yang lebih tenang, kamu bisa lihat beberapa opsi sekaligus lalu pilih yang paling pas dengan kebutuhan dan budget." },
  ];
  const pemilikPoints = [
    "Tampilkan kos dengan foto depan dan foto detail kamar agar calon penyewa lebih yakin.",
    "Jangkau mahasiswa yang memang sedang mencari kos di area kampus Jember.",
    "Atur informasi harga, fasilitas, dan lokasi kos supaya lebih mudah dibandingkan.",
  ];
  const [activeFilter, setActiveFilter] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [kosList, setKosList] = useState<KosItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadKos = async () => {
      const { data } = await GetKos();
      setKosList(data);
      setIsLoading(false);
    };
    loadKos();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="mx-auto mt-6 flex w-full max-w-6xl flex-col items-center px-4 py-16 text-center sm:mt-8 sm:py-20 md:mt-10">
        <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-[#00885D]">
          Platform pencarian kos area Jember
        </span>
        <SplitText text="Cari kosan di Jember tanpa ribet." className="mt-6 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl" splitType="lines" />
        <TextType text={["Temukan kos idaman sesuai dengan keinginan anda."]} typingSpeed={30} pauseDuration={1500} showCursor cursorCharacter="|" loop={false} className="mb-4 text-sm text-gray-400 sm:text-base"/>
        <InputanUi value={searchValue} onValueChange={setSearchValue} className="max-w-2xl px-0" />
      </section>       

      <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:pb-16">
        <div className="rounded-3xl bg-white px-5 py-6 shadow-sm sm:px-6 sm:py-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Kos Terbaru</h1>
              <p className="mt-1 text-sm text-slate-600">Pilihan kos yang sedang banyak dicari di daerah Jember.</p>
            </div>
            <Link href={searchValue.trim() ? `/listKos?search=${encodeURIComponent(searchValue)}` : "/listKos"} className="w-fit border-b border-[#00885D] pb-1 text-sm text-[#00885D]">Lihat Semua Kos</Link>
          </div>
          {isLoading ? (
            <div className="mt-6 flex gap-4 overflow-x-auto pb-2 sm:gap-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="w-[16.25rem] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:w-[17.8125rem]">
                  <div className="h-44 w-full animate-pulse bg-slate-100"></div>
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100"></div>
                    <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-4 w-28 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-5 w-24 animate-pulse rounded-lg bg-slate-100"></div>
                    <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <KosCards activeFilter={activeFilter} searchValue={searchValue} kosList={kosList} />
          )}
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <motion.div initial={{opacity:0, x:-30}} whileInView={{opacity:1, x:0}} transition={{duration:0.7}}>
              <span className="text-sm font-medium text-[#00885D]">Kenapa cari kos di sini?</span>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900 md:text-3xl">Supaya cari kos terasa lebih jelas, lebih cepat, dan tidak bikin capek sendiri.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">KosJemberan dirancang untuk membantu pencari kos melihat pilihan dari berbagai area di Jember dengan tampilan yang lebih ringkas. Fokusnya bukan sekadar banyak listing, tapi bagaimana informasi penting bisa langsung terlihat dan gampang dibandingkan.</p>
            </motion.div>
            <motion.div initial={{opacity:0, y:30}} whileInView={{opacity:1, y:0}} transition={{duration:0.7}}  className="mt-8 grid gap-3 sm:grid-cols-3 ">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">Area Jember</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">Pilihan kos dari beberapa kawasan yang sering dicari.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">Info Ringkas</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">Harga, lokasi, dan fasilitas lebih cepat terbaca.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">Bandingkan Mudah</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">Lihat beberapa opsi tanpa buka terlalu banyak halaman.</p>
              </div>
            </motion.div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {alasanCards.map((item, index) => (
              <motion.div key={item.id} initial={{opacity:0, y:24}} whileInView={{opacity:1, y:0}} transition={{duration:0.55, delay:index * 0.08}} viewport={{once:true, amount:0.25}} className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm transition-transform hover:-translate-y-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-sm font-semibold text-[#00885D]">{item.id}</div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 w-full max-w-6xl px-4">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">Informasi Area Populer di Jember</h1>
          <p className="mt-2 text-sm text-slate-600">Beberapa area yang sering jadi titik awal pencarian kos di Jember.</p>
        </div>
        <PlaceCards />
      </section>

      <section className="py-14 sm:py-18">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial={{opacity:0, x:-24}} whileInView={{opacity:1, x:0}} transition={{duration:0.6}} viewport={{once:true, amount:0.2}} className="rounded-3xl bg-[#0f172a] px-6 py-7 text-white shadow-sm">
            <span className="text-sm font-medium text-emerald-300">Ingin kosmu diposting di sini?</span>
            <h2 className="mt-3 text-2xl font-semibold md:text-3xl">Bantu calon penyewa menemukan kosmu dengan tampilan yang lebih rapi dan mudah dipahami.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Kalau kamu punya kos di area Jember, tampilkan informasi yang jelas sejak awal. Foto depan, detail kamar, harga, fasilitas, dan area kampus terdekat bisa jadi alasan calon penyewa lebih cepat menghubungi.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="/Auth/Login" className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">Masuk ke Dashboard</a>
              <a href="/listKos" className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/8">Lihat Contoh Listing</a>
            </div>
          </motion.div>
          <motion.div initial={{opacity:0, x:24}} whileInView={{opacity:1, x:0}} transition={{duration:0.6, delay:0.06}} viewport={{once:true, amount:0.2}} className="rounded-3xl border border-slate-200 bg-white px-6 py-7 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Kenapa menarik buat pemilik kos?</h3>
            <div className="mt-5 space-y-4">
              {pemilikPoints.map((item, index) => (
                <motion.div key={item} initial={{opacity:0, y:16}} whileInView={{opacity:1, y:0}} transition={{duration:0.45, delay:index * 0.08}} viewport={{once:true, amount:0.2}} className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-[#00885D]">{index + 1}</div>
                  <p className="text-sm leading-7 text-slate-600">{item}</p>
                </motion.div>
              ))}
            </div>
            <motion.div initial={{opacity:0, y:16}} whileInView={{opacity:1, y:0}} transition={{duration:0.45, delay:0.22}} viewport={{once:true, amount:0.2}} className="mt-6 rounded-2xl bg-slate-50 px-4 py-4">
              <p className="text-sm leading-7 text-slate-600">Mulai dari listing sederhana dulu juga tidak masalah. Yang penting calon penyewa bisa melihat kosmu dengan informasi yang jelas, foto yang layak, dan kontak yang mudah dihubungi.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
