"use client";

import { ensureProfile } from "@/app/services/auth";
import { createClient } from "@/utils/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function CallbackPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Menyelesaikan login Google...");

  useEffect(() => {
    const completeGoogleLogin = async () => {
      const supabase = createClient();
      const nextPath = searchParams.get("next") || "/";
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/Auth/Login");
        return;
      }

      const { error: profileError, role } = await ensureProfile(data.user);
      if (profileError) {
        setMessage("Login berhasil, tapi profile belum bisa disiapkan.");
        setTimeout(() => {
          router.replace(nextPath);
        }, 1200);
        return;
      }

      if (role === "owner" && (nextPath === "/" || nextPath === "/Auth/Login")) {
        router.replace("/Owner/Dashboard");
        return;
      }

      router.replace(nextPath);
    };

    completeGoogleLogin();
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Google Sign In</h1>
        <p className="mt-3 text-sm text-slate-500">{message}</p>
      </div>
    </main>
  );
}
