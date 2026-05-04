"use client";

import OwnerSidebar from "@/components/ownerSidebar";
import { useState } from "react";

const initialForm = {
  nama_kos: "",
  kategori_kos: "Putra",
  harga: "",
  jarak_kampus: "",
  alamat: "",
  kampus_terdekat: "",
  kecamatan: "",
  image_url: "",
};

export default function OwnerCreateKosPage() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  const handleChange = (field: keyof typeof initialForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("Data kos siap disimpan ke database setelah Supabase insert disambungkan.");
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-28">
      <section className="mx-auto flex max-w-6xl gap-6">
        <OwnerSidebar />
        <div className="flex-1 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-semibold text-slate-900">Tambah Kos</h1>
            <p className="mt-2 text-sm text-slate-500">Isi data kos sesuai kolom yang nanti dipakai di database dan halaman pencarian.</p>
          </div>
          <div className="grid grid-cols-[1.2fr_0.8fr] gap-5">
            <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Nama Kos</label>
                  <input value={form.nama_kos} onChange={(e) => handleChange("nama_kos", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Contoh: Kos Putra Arvin" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Kategori Kos</label>
                  <select value={form.kategori_kos} onChange={(e) => handleChange("kategori_kos", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100">
                    <option value="Putra">Putra</option>
                    <option value="Putri">Putri</option>
                    <option value="Campur">Campur</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Harga / Bulan</label>
                  <input value={form.harga} onChange={(e) => handleChange("harga", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="750000" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Jarak Kampus</label>
                  <input value={form.jarak_kampus} onChange={(e) => handleChange("jarak_kampus", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="5 menit dari UNEJ" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Kampus Terdekat</label>
                  <input value={form.kampus_terdekat} onChange={(e) => handleChange("kampus_terdekat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Universitas Jember" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Alamat</label>
                  <input value={form.alamat} onChange={(e) => handleChange("alamat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Jalan Jawa No. 12, Sumbersari, Jember" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Kecamatan</label>
                  <input value={form.kecamatan} onChange={(e) => handleChange("kecamatan", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Sumbersari" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Image URL</label>
                  <input value={form.image_url} onChange={(e) => handleChange("image_url", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="https://..." />
                </div>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button type="submit" className="rounded-xl bg-[#00885D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700">
                  Simpan Draft
                </button>
                <button type="button" onClick={() => setForm(initialForm)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Reset
                </button>
              </div>
              {message && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-[#00885D]">{message}</p>}
            </form>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Preview Singkat</h2>
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex h-44 items-center justify-center bg-slate-100 text-sm text-slate-400">
                  {form.image_url ? <img src={form.image_url} alt={form.nama_kos || "Preview kos"} className="h-full w-full object-cover" /> : "Preview gambar kos"}
                </div>
                <div className="p-4">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{form.kategori_kos || "Kategori"}</span>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{form.nama_kos || "Nama kos akan muncul di sini"}</h3>
                  <p className="mt-1 text-sm text-slate-500">{form.jarak_kampus || "Jarak kampus"}</p>
                  <p className="mt-1 text-sm text-slate-500">{form.alamat || "Alamat lengkap kos"}</p>
                  <p className="mt-3 font-bold text-[#00885D]">{form.harga ? `Rp ${Number(form.harga).toLocaleString("id-ID")}/bulan` : "Harga belum diisi"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
