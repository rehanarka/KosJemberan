import { Suspense } from "react";
import CallbackPageClient from "./CallbackPageClient";

function CallbackPageFallback() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><div className="h-40 w-full max-w-md animate-pulse rounded-3xl bg-slate-100"></div></main>;
}

export default function AuthCallbackPage() {
  return <Suspense fallback={<CallbackPageFallback />}><CallbackPageClient /></Suspense>;
}
