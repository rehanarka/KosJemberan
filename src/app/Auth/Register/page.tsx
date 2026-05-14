import { Suspense } from "react";
import RegisterPageClient from "./RegisterPageClient";

function RegisterPageFallback() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10"><div className="h-[420px] w-full max-w-md animate-pulse rounded-3xl bg-slate-100"></div></main>;
}

export default function RegisterPage() {
  return <Suspense fallback={<RegisterPageFallback />}><RegisterPageClient /></Suspense>;
}
