"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { GetCurrentUserRole, Login, LoginWithGoogle } from "@/app/services/auth";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";

export default function LoginPageClient() {
  const [status, setStatus] = useState<"error" | "success" | "">("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectByRole = async () => {
    const { role, requiresLogin } = await GetCurrentUserRole();

    if (requiresLogin) {
      setIsCheckingSession(false);
      return;
    }

    const redirect = searchParams.get("redirect");
    if (redirect) {
      router.replace(redirect);
      return;
    }

    if (role === "owner") {
      router.replace("/Owner/Dashboard");
      return;
    }

    router.replace("/");
  };

  useEffect(() => {
    const supabase = createClient();

    const syncExistingSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session?.user) {
        await redirectByRole();
        return;
      }

      setIsCheckingSession(false);
    };

    syncExistingSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await redirectByRole();
        return;
      }

      setIsCheckingSession(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router, searchParams]);

  useEffect(() => {
    if (searchParams.get("registered") === "1") {
      setStatus("success");
      setMessage("Akun berhasil dibuat. Cek emailmu dulu untuk aktivasi sebelum login.");
      return;
    }

    if (searchParams.get("confirmed") === "1") {
      setStatus("success");
      setMessage("Email berhasil diverifikasi. Sekarang kamu bisa masuk.");
      return;
    }

    if (searchParams.get("passwordReset") === "1") {
      setStatus("success");
      setMessage("Password berhasil diperbarui. Silakan masuk dengan password baru.");
    }
  }, [searchParams]);

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-4">
            <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-100"></div>
            <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100"></div>
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100"></div>
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100"></div>
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100"></div>
          </div>
        </div>
      </main>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setStatus("error");
      setMessage("Email tidak boleh kosong.");
      return;
    }

    if (!password) {
      setStatus("error");
      setMessage("Password tidak boleh kosong.");
      return;
    }

    if (password.length < 8) {
      setStatus("error");
      setMessage("Password minimal 8 karakter.");
      return;
    }

    setIsLoading(true);
    setStatus("");
    setMessage("");

    const { error, role } = await Login(email, password);
    if (error) {
      if (error.message.includes("Invalid login credentials")) {
        setStatus("error");
        setMessage("Email atau Password salah");
      } else if (error.message.includes("Email not confirmed")) {
        setStatus("error");
        setMessage("Email belum aktif. Cek inbox atau spam untuk verifikasi akun.");
      } else {
        setStatus("error");
        setMessage(error.message);
      }
      setIsLoading(false);
      return;
    }

    setStatus("success");
    setMessage("Login berhasil.");
    setIsLoading(false);
    setTimeout(() => {
      const redirect = searchParams.get("redirect");
      if (redirect) {
        router.push(redirect);
        return;
      }
      if (role === "owner") {
        router.push("/Owner/Dashboard");
        return;
      }
      router.push("/");
    }, 1200);
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setStatus("");
    setMessage("");
    const redirect = searchParams.get("redirect") || "/";
    const { error } = await LoginWithGoogle(redirect);

    if (error) {
      setStatus("error");
      setMessage(error.message);
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }} className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-wider text-[#00885D] sm:text-3xl">KosJemberan</h1>
          <p className="mt-2 text-sm text-slate-500">Masuk untuk mencari dan menyimpan kos favoritmu.</p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Masukkan email" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Masukkan password" autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-500">
              <input type="checkbox" className="accent-[#00885D]" />Ingat saya
            </label>
            <Link href="/Auth/ForgotPassword" className="text-[#00885D] hover:underline">Lupa password?</Link>
          </div>

          <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-[#00885D] py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? "Memproses..." : "Masuk"}
          </button>
          <button type="button" onClick={handleGoogleLogin} disabled={isGoogleLoading} className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">G</span>
            {isGoogleLoading ? "Mengalihkan..." : "Masuk dengan Google"}
          </button>
          {message && <p className={`rounded-lg px-4 py-2 text-center text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">Belum punya akun? <Link href="/Auth/Register" className="font-semibold text-[#00885D] hover:underline">Daftar</Link></p>
      </motion.div>
    </main>
  );
}
