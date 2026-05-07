"use client";

import Link from "next/link"
import {motion} from "motion/react"
import { AnimatePresence } from "motion/react";
import { usePathname } from "next/navigation";
import { InputanUi } from "./reactBits/placeholders";
import { Menu, X } from "lucide-react";
import { useState } from "react";

type HeaderInnerProps = {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
}

export default function Header({ searchValue, onSearchChange }: HeaderInnerProps){
    const pathName = usePathname()
    const [isOpen, setIsOpen] = useState(false);
    const showSearch = searchValue !== undefined || onSearchChange !== undefined;
    const active = (href: string) => pathName === href
    
    const baseclass = "border-b-3 border-transparent pb-2 font-semibold transition-colors"
    const activeClass = "text-[#118b62] border-[#118b62] hover:text-black hover:border-black"
    const inactiveclass = "text-black hover:text-[#118b62] hover:border-[#118b62]"
    const navClass = (href: string) => `${baseclass} ${active(href) ? activeClass : inactiveclass}`

    return(
        <motion.header className="fixed top-0 z-60 w-full border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur-sm">
            <div className="mx-auto max-w-6xl px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 md:gap-6">
                        <motion.h1 initial={{ x:-10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}} className="border-r-2 border-[#118b62] pr-3 text-sm font-black tracking-wider text-[#118b62] sm:pr-4 sm:text-base">KosJemberan</motion.h1>
                        <div className="hidden items-center gap-6 md:flex">
                            <Link href="/" className={navClass("/")}>CariKos</Link>
                            <Link href="/Tentang" className={navClass("/Tentang")}>Tentang</Link>
                            <Link href="/listKos" className={navClass("/listKos")}>ListKos</Link>
                        </div>
                    </div>
                    <motion.div initial={{ x:10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}} className="hidden items-center gap-4 md:flex">
                        {showSearch && <InputanUi value={searchValue} onValueChange={onSearchChange} className="max-w-md px-0" />}
                        <Link href="/Auth/Login">
                            <button className="w-20 rounded-lg bg-[#00885D] px-4 py-2 text-white tracking-widest hover:cursor-pointer hover:bg-green-600">Login</button>
                        </Link>
                    </motion.div>
                    <button onClick={() => setIsOpen((prev) => !prev)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden">
                        {isOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
                {showSearch && <div className="mt-3 md:hidden"><InputanUi value={searchValue} onValueChange={onSearchChange} className="max-w-none px-0" /></div>}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }} transition={{ duration:0.2 }} className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
                        <div className="flex flex-col gap-3">
                            <Link href="/" onClick={() => setIsOpen(false)} className={`${navClass("/")} w-fit`}>CariKos</Link>
                            <Link href="/Tentang" onClick={() => setIsOpen(false)} className={`${navClass("/Tentang")} w-fit`}>Tentang</Link>
                            <Link href="/listKos" onClick={() => setIsOpen(false)} className={`${navClass("/listKos")} w-fit`}>ListKos</Link>
                            <Link href="/Auth/Login" onClick={() => setIsOpen(false)} className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-[#00885D] px-4 py-3 text-sm font-semibold text-white">
                                Login
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    )
}
