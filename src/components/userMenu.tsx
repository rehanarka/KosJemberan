"use client";

import { logout } from "@/app/services/auth";
import { createClient } from "@/utils/supabase/client";
import { ChevronDown, Heart, LogOut, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type UserMenuProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

type AuthUserState = {
  email: string;
  username: string;
  role: string;
};

const getUserLabel = (user: any) => {
  const username = typeof user?.user_metadata?.username === "string" ? user.user_metadata.username : "";
  const email = user?.email ?? "";
  return {
    email,
    username: username || email.split("@")[0] || "User",
    role: typeof user?.user_metadata?.role === "string" ? user.user_metadata.role : "User",
  };
};

export default function UserMenu({ mobile = false, onNavigate }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AuthUserState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUser(getUserLabel(data.user));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };

    loadUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(getUserLabel(session.user));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const initial = useMemo(() => user?.username?.charAt(0).toUpperCase() || "U", [user?.username]);

  if (isLoading) {
    return mobile ? (
      <div className="mt-2 h-15 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
    ) : (
      <div className="h-12 w-24 rounded-full border border-slate-200 bg-slate-100 animate-pulse" />
    );
  }

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) {
      console.log(error.message);
      return;
    }
    setIsOpen(false);
    onNavigate?.();
    router.push("/");
  };

  if (!user) {
    return (
      <Link href="/Auth/Login" onClick={onNavigate} className={mobile ? "mt-2 inline-flex w-full items-center justify-center rounded-xl bg-[#00885D] px-4 py-3 text-sm font-semibold text-white" : "inline-flex items-center justify-center rounded-lg bg-[#00885D] px-4 py-2 text-white tracking-widest hover:bg-green-600"}>
        Login
      </Link>
    );
  }

  if (mobile) {
    return (
      <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-[#00885D]">{initial}</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{user.username}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Link href="/Profil" onClick={onNavigate} className={`rounded-xl px-3 py-2 text-sm ${pathname === "/Profil" ? "bg-emerald-50 text-[#00885D]" : "text-slate-700 hover:bg-white"}`}>Profil</Link>
          <Link href="/KosTersimpan" onClick={onNavigate} className={`rounded-xl px-3 py-2 text-sm ${pathname === "/KosTersimpan" ? "bg-emerald-50 text-[#00885D]" : "text-slate-700 hover:bg-white"}`}>KosTersimpan</Link>
          <button type="button" onClick={handleLogout} className="cursor-pointer rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-white">Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button type="button" aria-label={isOpen ? "Tutup menu profil" : "Buka menu profil"} aria-expanded={isOpen} onClick={() => setIsOpen((prev) => !prev)} className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 transition hover:border-emerald-200 hover:bg-emerald-50">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-[#00885D]">{initial}</div>
        <ChevronDown size={16} className="text-slate-500" />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-14 z-70 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-[#00885D]">{initial}</div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{user.username}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
          </div>
          <div className="p-2">
            <div className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600">
              <User size={16} />
              <span>{user.role}</span>
            </div>
            <Link href="/Profil" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50">
              <User size={16} />
              <span>Profil</span>
            </Link>
            <Link href="/KosTersimpan" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50">
              <Heart size={16} />
              <span>KosTersimpan</span>
            </Link>
            <button type="button" onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-600 transition hover:bg-red-50">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
