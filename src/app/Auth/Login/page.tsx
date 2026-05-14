import { Suspense } from "react";
import LoginPageClient from "./LoginPageClient";

function LoginPageFallback() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10"><div className="h-[420px] w-full max-w-md animate-pulse rounded-3xl bg-slate-100"></div></main>;
}

export default function LoginPage() {
  return <Suspense fallback={<LoginPageFallback />}><LoginPageClient /></Suspense>;
}
