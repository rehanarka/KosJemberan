"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { RequestPasswordReset } from "@/app/services/auth";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"error" | "success" | "">("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setStatus("error");
      setMessage("Email tidak boleh kosong.");
      return;
    }

    setIsLoading(true);
    setStatus("");
    setMessage("");

    const { error } = await RequestPasswordReset(email);

    if (error) {
      setStatus("error");
      setMessage(error.message);
      setIsLoading(false);
      return;
    }

    setStatus("success");
    setMessage("Link reset password sudah dikirim. Cek inbox atau folder spam emailmu.");
    setIsLoading(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-wider text-[#00885D] sm:text-3xl">Reset Password</h1>
          <p className="mt-2 text-sm text-slate-500">Masukkan email akunmu, nanti kami kirim link untuk mengganti password.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Masukkan email" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
          </div>

          <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-[#00885D] py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? "Mengirim..." : "Kirim Link Reset"}
          </button>

          {message && <p className={`rounded-lg px-4 py-3 text-center text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">Sudah ingat password? <Link href="/Auth/Login" className="font-semibold text-[#00885D] hover:underline">Kembali ke login</Link></p>
      </motion.div>
    </main>
  );
}
