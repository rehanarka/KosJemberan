"use client"

import {motion} from "motion/react"

export default function Footer(){
    return(
        <motion.footer
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-20 w-full border-t border-slate-200 bg-white"
        >
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                <div className="max-w-xs">
                    <h1 className="text-xl font-bold tracking-wide text-[#00885D]">KosJemberan</h1>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        Bantu pencari kos menemukan tempat tinggal yang nyaman, jelas informasinya, dan mudah dibandingkan di area Jember.
                    </p>
                </div>
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">KosJemberan</h2>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p>Tentang Kami</p>
                        <p>Kebijakan Privasi</p>
                        <p>Syarat & Ketentuan</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Mahasiswa</h2>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p>Kampus Jember</p>
                        <p>Tips Cari Kos</p>
                        <p>Panduan Mahasiswa</p>
                        <p>Info Jember</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Pemilik Kos</h2>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p>Partner Pemilik</p>
                        <p>Claim Kos</p>
                        <p>Daftarkan Kos</p>
                        <p>Iklan Berbayar</p>
                    </div>
                </div>
            </div>
            <div className="border-t border-slate-100 px-6 py-4 text-center text-sm text-slate-500">
                2026 KosJemberan. Dibuat untuk membantu pencarian kos di Jember.
            </div>
        </motion.footer>
    )
}
