
"use client"

import Link from "next/link";
import {motion} from "motion/react"

const Akun = [
    {
        username: "admin",
        password: "adminKos"
    }
]

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div initial={{opacity:0, y:10}} animate={{ y:0, opacity:1 }} transition={{duration:0.5}}   className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
        <div className="text-center">
          <h1 className="text-3xl font-black tracking-wider text-[#00885D]">
            KosJemberan
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Masuk untuk mencari dan menyimpan kos favoritmu.
          </p>
        </div>

        <form className="mt-8 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input type="email" placeholder="Masukkan email" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100"/>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input type="password" placeholder="Masukkan password" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100"/>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-500">
              <input type="checkbox" className="accent-[#00885D]" />Ingat saya
            </label>
            <Link href="#" className="text-[#00885D] hover:underline">Lupa password?</Link>
          </div>

          <button type="submit"className="w-full rounded-xl bg-[#00885D] py-3 text-sm font-semibold text-white transition hover:bg-green-700 hover:cursor-pointer">Masuk</button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">Belum punya akun?{" "}
          <Link href="/Register" className="font-semibold text-[#00885D] hover:underline">Daftar</Link>
        </p>
      </motion.div>
    </main>
  );
}