"use client";

import Link from "next/link"
import {motion} from "motion/react"
import { usePathname } from "next/navigation";
import { InputanUi } from "./reactBits/placeholders";

type HeaderInnerProps = {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
}

export default function Header({ searchValue, onSearchChange }: HeaderInnerProps){
    const pathName = usePathname()
    const active = (href: string) => pathName === href
    
    const baseclass = "border-b-3 border-transparent pb-2 font-semibold transition-colors"
    const activeClass = "text-[#118b62] border-[#118b62] hover:text-black hover:border-black"
    const inactiveclass = "text-black hover:text-[#118b62] hover:border-[#118b62]"
    const navClass = (href: string) => `${baseclass} ${active(href) ? activeClass : inactiveclass}`

    return(
        <motion.div className=" w-full fixed flex justify-between p-5 bg-white border-b border-slate-100 shadow-sm items-center h-20 z-60">
            <div className="flex gap-6">
                <motion.h1  initial={{ x:-10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}}  className="text-[#118b62] font-black tracking-wider border-r-2 pr-4 border-[#118b62]">KosJemberan</motion.h1>
                <Link href="/" className={navClass("/")}>CariKos</Link>
                <Link href="/Tentang" className={navClass("/Tentang")}>Tentang</Link>
                <Link href="/listKos" className={navClass("/listKos")}>ListKos</Link>
            </div>
            <motion.div  initial={{ x:10, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{duration:0.5}} className="flex gap-4">
                <InputanUi value={searchValue} onValueChange={onSearchChange} />
                <Link href="/Auth/Login">
                    <button className="bg-[#00885D] text-white w-20 px-4 py-2 rounded-lg tracking-widest hover:bg-green-600 hover:cursor-pointer">Login</button>
                </Link>
            </motion.div>
        </motion.div>
    )
}
