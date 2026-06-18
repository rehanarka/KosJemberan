"use client"

import Link from "next/link";
import {motion} from "motion/react"

const adminWhatsapp = "6289672921741";

type FooterLink = {
    label: string;
    href: string;
    external?: boolean;
};

type FooterGroup = {
    title: string;
    links: FooterLink[];
};

const footerGroups: FooterGroup[] = [
    {
        title: "Navigasi",
        links: [
            { label: "Beranda", href: "/" },
            { label: "List Kos", href: "/listKos" },
            { label: "Kos Tersimpan", href: "/KosTersimpan" },
        ],
    },
    {
        title: "Pengguna",
        links: [
            { label: "Login", href: "/Auth/Login" },
            { label: "Daftar", href: "/Auth/Register" },
            { label: "Profil", href: "/Profil" },
        ],
    },
    {
        title: "Bantuan",
        links: [
            { label: "Hubungi Admin", href: `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent("Halo admin, saya ingin bertanya tentang KosJemberan.")}`, external: true },
            { label: "Daftarkan Kos", href: `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent("Halo admin, saya ingin kos saya diposting di KosJemberan.")}`, external: true },
        ],
    },
];

export default function Footer(){
    return(
        <motion.footer
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-20 w-full border-t border-slate-200 bg-white"
        >
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
                <div className="max-w-sm">
                    <h1 className="text-xl font-bold tracking-wide text-[#00885D]">KosJemberan</h1>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        Bantu pencari kos menemukan tempat tinggal yang nyaman, jelas informasinya, dan mudah dibandingkan di area Jember.
                    </p>
                    <a href={`https://wa.me/${adminWhatsapp}?text=${encodeURIComponent("Halo admin KosJemberan, saya ingin bertanya.")}`} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700">
                        Chat Admin
                    </a>
                </div>
                {footerGroups.map((group) => (
                    <div key={group.title}>
                        <div className="grid grid-cols-2">
                            <div>
                                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">{group.title}</h2>
                                <div className="mt-4 space-y-2 text-sm text-slate-600">
                                    {group.links.map((link) => (
                                        link.external ? (
                                            <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="block transition hover:cursor-pointer hover:text-[#00885D]">
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link key={link.label} href={link.href} className="block transition hover:cursor-pointer hover:text-[#00885D]">
                                                {link.label}
                                            </Link>
                                        )
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="border-t border-slate-100 px-6 py-4 text-center text-sm text-slate-500">
                2026 KosJemberan. Dibuat untuk membantu pencarian kos di Jember.
            </div>
        </motion.footer>
    )
}
