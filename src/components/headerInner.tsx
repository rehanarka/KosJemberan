"use client";

import Link from "next/link"
import {motion} from "motion/react"
import { AnimatePresence } from "motion/react";
import { usePathname } from "next/navigation";
import { InputanUi } from "./reactBits/placeholders";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import UserMenu from "./userMenu";

type HeaderInnerProps = {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
}

export default function Header({ searchValue, onSearchChange }: HeaderInnerProps){
    const pathName = usePathname()
    const [isOpen, setIsOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const showSearch = searchValue !== undefined || onSearchChange !== undefined;
    const active = (href: string) => pathName === href
    
    const baseclass = "border-b-3 border-transparent pb-2 font-semibold transition-colors"
    const activeClass = "text-[#118b62] border-[#118b62] hover:text-black hover:border-black"
    const inactiveclass = "text-black hover:text-[#118b62] hover:border-[#118b62]"
    const navClass = (href: string) => `${baseclass} ${active(href) ? activeClass : inactiveclass}`

    useEffect(() => {
        const supabase = createClient();

        const loadUser = async () => {
            const { data } = await supabase.auth.getUser();
            setIsLoggedIn(Boolean(data.user));
            setIsAuthReady(true);
        };

        loadUser();

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsLoggedIn(Boolean(session?.user));
            setIsAuthReady(true);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    return(
        <motion.header className="fixed top-0 z-60 w-full border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur-sm">
            <div className="mx-auto max-w-6xl px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 md:gap-6">
                        <motion.h1 initial={{ x:-10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}} className="border-r-2 border-[#118b62] pr-3 text-sm font-black tracking-wider text-[#118b62] sm:pr-4 sm:text-base">KosJemberan</motion.h1>
                        <div className="hidden items-center gap-6 md:flex">
                            <Link href="/" className={navClass("/")}>Beranda</Link>
                            <Link href="/listKos" className={navClass("/listKos")}>ListKos</Link>
                            {isAuthReady && isLoggedIn && <Link href="/KosTersimpan" className={navClass("/KosTersimpan")}>KosTersimpan</Link>}
                        </div>
                    </div>
                    <motion.div initial={{ x:10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}} className="hidden items-center gap-4 md:flex">
                        {showSearch && <InputanUi value={searchValue} onValueChange={onSearchChange} className="max-w-md px-0" />}
                        <UserMenu />
                    </motion.div>
                    <button type="button" aria-label={isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"} aria-expanded={isOpen} onClick={() => setIsOpen((prev) => !prev)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden">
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
                            <Link href="/listKos" onClick={() => setIsOpen(false)} className={`${navClass("/listKos")} w-fit`}>ListKos</Link>
                            {isAuthReady && isLoggedIn && <Link href="/KosTersimpan" onClick={() => setIsOpen(false)} className={`${navClass("/KosTersimpan")} w-fit`}>KosTersimpan</Link>}
                            <UserMenu mobile onNavigate={() => setIsOpen(false)} />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    )
}
