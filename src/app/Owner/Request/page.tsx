"use client";

import OwnerSidebar from "@/components/ownerSidebar";

const requests = [
  { id: 1, nama: "Rafi Ahmad", kos: "Kos Putra Arvin", status: "Menunggu" },
  { id: 2, nama: "Nabila Putri", kos: "Kos Putri Mawar", status: "Diterima" },
];

export default function OwnerRequestPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-28">
      <section className="mx-auto flex max-w-6xl gap-6">
        <OwnerSidebar />
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Request</h1>
          <p className="mt-2 text-sm text-slate-500">Daftar permintaan calon penyewa kos.</p>
          <div className="mt-6 space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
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
