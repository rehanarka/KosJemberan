"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from  "@/app/services/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalConfirm from "@/components/PopUp/Confirm&Batal";

export default function OwnerSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navClass = (href: string) => `block rounded-xl px-4 py-3 text-sm font-medium transition ${isActive(href) ? "bg-emerald-50 text-[#00885D]" : "text-slate-700 hover:bg-slate-100"}`;
  const router = useRouter(); 
  const [openModal, setOpenModal] = useState(false);
  const handleLogout = async () => {
    const {error} = await logout();
      if (error){
        console.log(error.message);
        return;
      }
      router.push("/")
  }
  return (
    <aside className="flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:fixed lg:left-0 lg:top-0 lg:bottom-0 lg:z-50 lg:w-[260px] lg:rounded-none lg:border-y-0 lg:border-l-0">
      <div>
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-xl font-black tracking-wide text-[#00885D]">Owner Panel</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola listing kos dan pembayaran tayang dari pemilik.</p>
        </div>
        <nav className="mt-5 flex flex-wrap gap-2 lg:block lg:space-y-2">
          <Link href="/Owner/Dashboard" className={navClass("/Owner/Dashboard")}>Dashboard</Link>
          <Link href="/Owner/Kos/List" className={navClass("/Owner/Kos/List")}>List Kos</Link>
          <Link href="/Owner/Kos/Create" className={navClass("/Owner/Kos/Create")}>Tambah Kos</Link>
          <Link href="/Owner/Laporan" className={navClass("/Owner/Laporan")}>Laporan</Link>
          
        </nav>
      </div>
      <button onClick={() => setOpenModal(true)} className="mt-5 cursor-pointer rounded-xl bg-[#f06868] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#f12020] lg:mt-0">
        Logout
      </button>
      <ModalConfirm isOpen={openModal} message="Apakah anda yakin ingin keluar?" confirmText="Yakin" cancelText="Batal" onClose={() => setOpenModal(false)} onConfirm={handleLogout}/>
    </aside>
  );
}
