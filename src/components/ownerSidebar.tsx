"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function OwnerSidebar() {
  const pathname = usePathname();
  const navClass = (href: string) => `block rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === href ? "bg-emerald-50 text-[#00885D]" : "text-slate-700 hover:bg-slate-100"}`;

  return (
    <aside className="flex h-full min-h-[calc(100vh-7rem)] w-[260px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-xl font-black tracking-wide text-[#00885D]">Owner Panel</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola data kos dan permintaan masuk.</p>
        </div>
        <nav className="mt-5 space-y-2">
          <Link href="/Owner/Dashboard" className={navClass("/Owner/Dashboard")}>Dashboard</Link>
          <Link href="/Owner/Request" className={navClass("/Owner/Request")}>Request</Link>
        </nav>
      </div>
      <Link href="/Owner/Kos/Create" className="rounded-xl bg-[#00885D] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-green-700">
        + Tambah Kos
      </Link>
    </aside>
  );
}
