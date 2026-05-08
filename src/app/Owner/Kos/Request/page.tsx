"use client";

import OwnerSidebar from "@/components/ownerSidebar";

const requests: { id: string; nama: string; kos: string; status: "Diterima" | "Menunggu"; }[] = [];

export default function OwnerRequestPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="flex flex-col gap-6 px-4 py-6 lg:pl-[284px] lg:pr-6">
        <OwnerSidebar />
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Request</h1>
          <p className="mt-2 text-sm text-slate-500">Daftar permintaan upload kos.</p>
          <div className="mt-6 space-y-4">
            {requests.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 text-center">Belum ada request yang masuk.</div>}
            {requests.map((request) => (
              <div key={request.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">{request.nama}</h2>
                  <p className="text-sm text-slate-500">{request.kos}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${request.status === "Diterima" ? "bg-emerald-50 text-[#00885D]" : "bg-amber-50 text-amber-600"}`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
