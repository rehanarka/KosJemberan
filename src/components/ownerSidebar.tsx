"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from  "@/app/services/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalConfirm from "@/components/PopUp/Confirm&Batal";

export default function OwnerSidebar() {
  const pathname = usePathname();
  const navClass = (href: string) => `block rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === href ? "bg-emerald-50 text-[#00885D]" : "text-slate-700 hover:bg-slate-100"}`;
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
    <aside className="flex h-screen w-[260px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-xl font-black tracking-wide text-[#00885D]">Owner Panel</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola data kos dan permintaan masuk.</p>
        </div>
        <nav className="mt-5 space-y-2">
          <Link href="/Owner/Dashboard" className={navClass("/Owner/Dashboard")}>Dashboard</Link>
          <Link href="/Owner/Kos/Request" className={navClass("/Owner/Kos/Request")}>Request</Link>
        </nav>
      </div>
      <button onClick={() => setOpenModal(true)} className="rounded-xl bg-[#f06868] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#f12020]">
        Logout
      </button>
      <ModalConfirm isOpen={openModal} message="Apakah anda yakin ingin keluar?" confirmText="Yakin" cancelText="Batal" onClose={() => setOpenModal(false)} onConfirm={handleLogout}/>
    </aside>
  );
}
