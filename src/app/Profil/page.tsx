"use client";

import { GetCurrentProfile, UpdateCurrentProfile } from "@/app/services/auth";
import { GetSavedKos } from "@/app/services/kos";
import Footer from "@/components/footer";
import HeaderInner from "@/components/headerInner";
import { Heart, Mail, PencilLine, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ProfileState = Awaited<ReturnType<typeof GetCurrentProfile>>["data"];

export default function ProfilPage() {
  const [profile, setProfile] = useState<ProfileState | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<"error" | "success" | "">("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      const { data, requiresLogin: needLogin, error } = await GetCurrentProfile();

      if (needLogin || !data) {
        setRequiresLogin(true);
        setIsLoading(false);
        return;
      }

      if (error) {
        setMessage(error.message || "Profil belum bisa dimuat.");
        setStatus("error");
        setIsLoading(false);
        return;
      }

      setProfile(data);
      setEditUsername(data.username);

      const { data: savedKos } = await GetSavedKos();
      setSavedCount(savedKos.length);
      setIsLoading(false);
    };

    loadProfile();
  }, []);

  const initial = useMemo(() => profile?.username?.charAt(0).toUpperCase() || "U", [profile?.username]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editUsername.trim()) {
      setStatus("error");
      setMessage("Username tidak boleh kosong.");
      return;
    }

    setIsSaving(true);
    setStatus("");
    setMessage("");

    const { error } = await UpdateCurrentProfile(editUsername);

    if (error) {
      setStatus("error");
      setMessage(error.message || "Profil belum bisa diperbarui.");
      setIsSaving(false);
      return;
    }

    setProfile((prev) => prev ? { ...prev, username: editUsername.trim() } : prev);
    setEditUsername((prev) => prev.trim());
    setStatus("success");
    setMessage("Profil berhasil diperbarui.");
    setIsSaving(false);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderInner />
      <section className="mx-auto w-full max-w-5xl px-4 py-26">
        {isLoading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-20 w-20 animate-pulse rounded-full bg-slate-100"></div>
            <div className="mt-5 h-7 w-48 animate-pulse rounded-xl bg-slate-100"></div>
            <div className="mt-3 h-5 w-72 animate-pulse rounded-xl bg-slate-100"></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-100"></div>)}
            </div>
          </div>
        ) : requiresLogin ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <h1 className="text-2xl font-semibold text-slate-900">Login dulu untuk buka profil</h1>
            <p className="mt-2 text-sm text-slate-500">Masuk ke akunmu untuk melihat informasi profil dan kos yang pernah disimpan.</p>
            <Link href="/Auth/Login?redirect=%2FProfil" className="mt-5 inline-flex rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
              Login Sekarang
            </Link>
          </div>
        ) : profile ? (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-[#00885D]">{initial}</div>
                <div>
                  <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">{profile.username}</h1>
                  <p className="mt-2 text-sm text-slate-500">Akun pengguna KosJemberan untuk menyimpan kos dan memantau pilihan favorit.</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3 text-slate-500">
                  <Mail size={18} />
                  <span className="text-sm">Email</span>
                </div>
                <p className="mt-3 font-semibold text-slate-900">{profile.email}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3 text-slate-500">
                  <User size={18} />
                  <span className="text-sm">Username</span>
                </div>
                <p className="mt-3 font-semibold text-slate-900">{profile.username}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3 text-slate-500">
                  <Heart size={18} />
                  <span className="text-sm">Kos Tersimpan</span>
                </div>
                <p className="mt-3 font-semibold text-slate-900">{savedCount} kos</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <PencilLine size={18} className="text-slate-500" />
                <h2 className="text-lg font-semibold text-slate-900">Edit Profil</h2>
              </div>
              <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label className="text-sm font-medium text-slate-700">Username</label>
                  <input value={editUsername} onChange={(e) => setEditUsername(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Masukkan username baru" />
                </div>
                <button type="submit" disabled={isSaving} className="rounded-xl bg-[#00885D] px-5 py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </form>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/Auth/ForgotPassword" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Ganti Password
                </Link>
              </div>
              {message && <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Akses Cepat</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Link href="/KosTersimpan" className="rounded-2xl border border-slate-200 px-4 py-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Lihat semua kos tersimpan
                </Link>
                <Link href="/listKos" className="rounded-2xl border border-slate-200 px-4 py-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Cari kos lain
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </section>
      <Footer />
    </main>
  );
}
