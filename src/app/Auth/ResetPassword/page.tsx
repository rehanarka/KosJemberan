"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { UpdatePassword, logout } from "@/app/services/auth";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"error" | "success" | "">("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setHasRecoverySession(Boolean(data.session));
      setIsReady(true);
    };

    loadSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setHasRecoverySession(Boolean(session));
        setIsReady(true);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      setStatus("error");
      setMessage("Password baru tidak boleh kosong.");
      return;
    }

    if (password.length < 8) {
      setStatus("error");
      setMessage("Password minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Konfirmasi password belum sama.");
      return;
    }

    setIsLoading(true);
    setStatus("");
    setMessage("");

    const { error } = await UpdatePassword(password);

    if (error) {
      setStatus("error");
      setMessage(error.message);
      setIsLoading(false);
      return;
    }

    await logout();
    setStatus("success");
    setMessage("Password berhasil diubah. Kamu akan diarahkan ke login.");
    setIsLoading(false);
    setTimeout(() => {
      router.replace("/Auth/Login?passwordReset=1");
    }, 1200);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-wider text-[#00885D] sm:text-3xl">Buat Password Baru</h1>
          <p className="mt-2 text-sm text-slate-500">Gunakan password baru yang kuat supaya akunmu tetap aman.</p>
        </div>

        {!isReady ? (
          <div className="mt-8 space-y-3">
            <div className="h-12 animate-pulse rounded-xl bg-slate-100"></div>
            <div className="h-12 animate-pulse rounded-xl bg-slate-100"></div>
            <div className="h-12 animate-pulse rounded-xl bg-slate-100"></div>
          </div>
        ) : !hasRecoverySession ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <p className="text-sm text-slate-600">Link reset password ini sudah tidak valid atau sesi pemulihannya belum terbaca.</p>
            <Link href="/Auth/ForgotPassword" className="mt-4 inline-flex rounded-xl bg-[#00885D] px-4 py-2 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700">Minta Link Baru</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-700">Password Baru</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Masukkan password baru" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Konfirmasi Password</label>
              <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="Ulangi password baru" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
            </div>

            <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-[#00885D] py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? "Menyimpan..." : "Simpan Password Baru"}
            </button>

            {message && <p className={`rounded-lg px-4 py-3 text-center text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
          </form>
        )}
      </motion.div>
    </main>
  );
}
