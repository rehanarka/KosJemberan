"use client";

import { KosForm, KosVarian, TambahKos } from "@/app/services/kos";
import OwnerSidebar from "@/components/ownerSidebar";
import { useMemo, useState } from "react";

const fasilitasOptions = ["WiFi", "Kamar Mandi Dalam", "Parkir Mobil", "Lemari", "Meja Belajar", "Bebas Jam Malam", "Free Listrik", "Pet Friendly", "Dapur Pribadi", "Balcon Pribadi", "Kamar Mandi Luar", "AC", "Kipas Angin", "TV", "Mesin Cuci"];

type CreateKosFormState = Omit<KosForm, "harga" | "nominal_pembayaran" | "varian_kamar"> & {
  harga: string;
  nominal_pembayaran: string;
};

type VarianFormState = Omit<KosVarian, "harga"> & {
  harga: string;
};

const initialForm: CreateKosFormState = {
  nama_kos: "",
  kategori_kos: "Putra",
  harga: "",
  jarak_kampus: "",
  alamat: "",
  kampus_terdekat: "",
  kecamatan: "",
  kontak_pemilik: "",
  tipe_pembayaran: "Bulanan",
  nominal_pembayaran: "",
  fasilitas: [],
};

const createInitialVarian = (): VarianFormState => ({
  nama_varian: "",
  harga: "",
  fasilitas: [],
  image_file: null,
  image_files: [],
  image_url: null,
  image_urls: [],
});

export default function OwnerCreateKosPage() {
  const [status, setStatus] = useState<"success" | "error" | "">("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [detailImages, setDetailImages] = useState<File[]>([]);
  const [varians, setVarians] = useState<VarianFormState[]>([]);

  const previewUrl = useMemo(() => imageFile ? URL.createObjectURL(imageFile) : "", [imageFile]);
  const detailPreviewUrls = useMemo(() => detailImages.map((file) => URL.createObjectURL(file)), [detailImages]);
  const variantHargaList = varians.map((item) => Number(item.harga || 0)).filter((item) => item > 0);
  const displayHargaMin = variantHargaList.length > 0 ? Math.min(...variantHargaList) : Number(form.harga || 0);
  const displayHargaMax = variantHargaList.length > 0 ? Math.max(...variantHargaList) : Number(form.harga || 0);

  const handleChange = (field: keyof typeof initialForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFasilitasChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      fasilitas: prev.fasilitas.includes(value) ? prev.fasilitas.filter((item) => item !== value) : [...prev.fasilitas, value],
    }));
  };

  const addVarian = () => {
    setVarians((prev) => [...prev, createInitialVarian()]);
  };

  const removeVarian = (index: number) => {
    setVarians((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  };

  const handleVarianChange = (index: number, field: keyof VarianFormState, value: string) => {
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  };

  const handleVarianImagesChange = (index: number, files: File[]) => {
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? { ...item, image_files: files, image_file: files[0] ?? null } : item));
  };

  const handleVarianFasilitasChange = (index: number, value: string) => {
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? {
      ...item,
      fasilitas: item.fasilitas.includes(value) ? item.fasilitas.filter((fasilitas) => fasilitas !== value) : [...item.fasilitas, value],
    } : item));
  };

  const resetForm = (clearFeedback = true) => {
    setForm(initialForm);
    setImageFile(null);
    setDetailImages([]);
    setVarians([]);
    if (clearFeedback) {
      setStatus("");
      setMessage("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!imageFile) {
      setStatus("error");
      setMessage("Gambar kos wajib diupload.");
      return;
    }

    if (!form.nama_kos) {
      setStatus("error");
      setMessage("Nama kos tidak boleh kosong.");
      return;
    }

    if (!form.harga && varians.length === 0) {
      setStatus("error");
      setMessage("Harga tidak boleh kosong kalau belum ada varian kamar.");
      return;
    }

    if (!form.alamat || !form.jarak_kampus || !form.kampus_terdekat || !form.kecamatan || !form.kontak_pemilik) {
      setStatus("error");
      setMessage("Alamat, jarak kampus, kampus terdekat, kecamatan, dan nomor pemilik wajib diisi.");
      return;
    }

    if (varians.some((item) => !item.nama_varian.trim() || !item.harga)) {
      setStatus("error");
      setMessage("Semua varian kamar harus punya nama dan harga.");
      return;
    }

    if (form.tipe_pembayaran !== "Trial" && !form.nominal_pembayaran) {
      setStatus("error");
      setMessage("Nominal biaya tayang tidak boleh kosong.");
      return;
    }

    setIsLoading(true);
    setStatus("");
    setMessage("");

    const { error } = await TambahKos({
      ...form,
      harga: Number(form.harga || 0),
      nominal_pembayaran: form.tipe_pembayaran === "Trial" ? 0 : Number(form.nominal_pembayaran),
      varian_kamar: varians.map((item) => ({
        nama_varian: item.nama_varian,
        harga: Number(item.harga),
        fasilitas: item.fasilitas,
        image_files: item.image_files ?? [],
        image_file: item.image_files?.[0] ?? item.image_file ?? null,
      })),
    }, imageFile, detailImages);

    if (error) {
      setStatus("error");
      setMessage(error.message || "Gagal menambahkan kos.");
      setIsLoading(false);
      return;
    }

    setStatus("success");
    setMessage("Data kos berhasil ditambahkan.");
    setIsLoading(false);
    resetForm(false);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="flex flex-col gap-6 px-4 py-6 lg:pl-[284px] lg:pr-6">
        <OwnerSidebar />
        <div className="mt-2 flex-1 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-semibold text-slate-900">Tambah Kos</h1>
            <p className="mt-2 text-sm text-slate-500">Isi data kos sesuai kolom yang dipakai di database dan halaman pencarian.</p>
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            <form onSubmit={handleSubmit} className="max-h-[calc(100vh-140px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid gap-4 sm:grid-cols-2">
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
                  <label className="text-sm font-medium text-slate-700">Harga Dasar / Bulan</label>
                  <input value={form.harga} onChange={(e) => handleChange("harga", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="750000" />
                  <p className="mt-2 text-xs text-slate-500">Kalau ada varian kamar, card publik akan otomatis pakai range harga varian.</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Jarak Kampus</label>
                  <input value={form.jarak_kampus} onChange={(e) => handleChange("jarak_kampus", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="5 menit dari UNEJ" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Kampus Terdekat</label>
                  <input value={form.kampus_terdekat} onChange={(e) => handleChange("kampus_terdekat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Universitas Jember" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Nomor Handphone Pemilik</label>
                  <input value={form.kontak_pemilik} onChange={(e) => handleChange("kontak_pemilik", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="628990507061" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Kecamatan</label>
                  <input value={form.kecamatan} onChange={(e) => handleChange("kecamatan", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Sumbersari" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Tipe Tagihan Tayang</label>
                  <select value={form.tipe_pembayaran} onChange={(e) => handleChange("tipe_pembayaran", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100">
                    <option value="Bulanan">Bulanan</option>
                    <option value="Tahunan">Tahunan</option>
                    <option value="DP">DP</option>
                    <option value="Trial">Trial</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Nominal Biaya Tayang</label>
                  <input value={form.tipe_pembayaran === "Trial" ? "0" : form.nominal_pembayaran} disabled={form.tipe_pembayaran === "Trial"} onChange={(e) => handleChange("nominal_pembayaran", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50 disabled:text-slate-400" placeholder="750000" />
                  <p className="mt-2 text-xs text-slate-500">{form.tipe_pembayaran === "Trial" ? "Trial otomatis gratis saat data disimpan." : "Jatuh tempo pembayaran pemilik akan dihitung otomatis dari tipe tagihan saat data disimpan."}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Foto Depan / Cover</label>
                  <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Foto Detail Kamar</label>
                  <input type="file" accept="image/*" multiple onChange={(e) => setDetailImages(Array.from(e.target.files ?? []))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Alamat</label>
                  <input value={form.alamat} onChange={(e) => handleChange("alamat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Jalan Jawa No. 12, Sumbersari, Jember" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Fasilitas Umum</label>
                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-4 text-xs sm:grid-cols-3">
                    {fasilitasOptions.map((item) => (
                      <label key={item} className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" checked={form.fasilitas.includes(item)} onChange={() => handleFasilitasChange(item)} className="h-4 w-4 accent-[#00885D]" />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="col-span-2 rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Varian Kamar</h2>
                      <p className="mt-1 text-sm text-slate-500">Tambahkan kalau satu tempat punya beberapa pilihan kamar dengan harga atau fasilitas berbeda.</p>
                    </div>
                    <button type="button" onClick={addVarian} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:cursor-pointer hover:bg-slate-50">
                      + Tambah Varian
                    </button>
                  </div>
                  <div className="mt-4 space-y-4">
                    {varians.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-sm text-slate-500">Belum ada varian. Kalau semua kamar sama, bagian ini boleh dibiarkan kosong.</div>}
                    {varians.map((varian, index) => (
                      <div key={varian.id ?? index} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-sm font-semibold text-slate-900">Varian {index + 1}</h3>
                          <button type="button" onClick={() => removeVarian(index)} className="text-sm font-medium text-red-600 hover:cursor-pointer">Hapus</button>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium text-slate-700">Nama Varian</label>
                            <input value={varian.nama_varian} onChange={(e) => handleVarianChange(index, "nama_varian", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="Contoh: Kamar AC" />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-slate-700">Harga Varian</label>
                            <input value={varian.harga} onChange={(e) => handleVarianChange(index, "harga", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" placeholder="1000000" />
                          </div>
                        </div>
                        <div className="mt-4 rounded-xl border border-slate-200 p-4">
                          <label className="text-sm font-medium text-slate-700">Foto Varian</label>
                          <input type="file" accept="image/*" multiple onChange={(e) => handleVarianImagesChange(index, Array.from(e.target.files ?? []))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                          {(varian.image_files ?? []).length > 0 && (
                            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                              {(varian.image_files ?? []).map((file, fileIndex) => (
                                <div key={`${file.name}-${fileIndex}`} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                  <img src={URL.createObjectURL(file)} alt={`Preview ${varian.nama_varian || `varian ${index + 1}`} ${fileIndex + 1}`} className="h-24 w-full object-cover" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
                          {fasilitasOptions.map((item) => (
                            <label key={`${item}-${index}`} className="flex items-center gap-2 text-sm text-slate-700">
                              <input type="checkbox" checked={varian.fasilitas.includes(item)} onChange={() => handleVarianFasilitasChange(index, item)} className="h-4 w-4 accent-[#00885D]" />
                              <span>{item}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button type="submit" disabled={isLoading} className="rounded-xl bg-[#00885D] px-5 py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {isLoading ? "Menyimpan..." : "Simpan Kos"}
                </button>
                <button type="button" onClick={() => resetForm()} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:cursor-pointer hover:bg-slate-50">
                  Reset
                </button>
              </div>
              {message && <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
            </form>
            <div className="max-h-[calc(100vh-140px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Preview Singkat</h2>
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex h-64 items-center justify-center bg-slate-100 text-sm text-slate-400">
                  {previewUrl ? <img src={previewUrl} alt={form.nama_kos || "Preview kos"} className="h-full w-full object-cover" /> : "Preview gambar kos"}
                </div>
                <div className="p-4">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{form.kategori_kos}</span>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{form.nama_kos || "Nama kos akan muncul di sini"}</h3>
                  <p className="mt-1 text-sm text-slate-500">{form.jarak_kampus || "Jarak kampus"}</p>
                  <p className="mt-1 text-sm text-slate-500">{form.alamat || "Alamat lengkap kos"}</p>
                  <p className="mt-2 text-sm text-slate-500">{form.fasilitas.length > 0 ? form.fasilitas.join(", ") : "Fasilitas umum belum dipilih"}</p>
                  <p className="mt-2 text-sm text-slate-500">{form.tipe_pembayaran ? `${form.tipe_pembayaran} - ${form.nominal_pembayaran ? `Rp ${Number(form.nominal_pembayaran).toLocaleString("id-ID")}` : "Nominal belum diisi"}` : "Biaya tayang belum diatur"}</p>
                  <p className="mt-3 font-bold text-[#00885D]">{displayHargaMin > 0 ? (displayHargaMin !== displayHargaMax ? `Rp ${displayHargaMin.toLocaleString("id-ID")} - Rp ${displayHargaMax.toLocaleString("id-ID")}/bulan` : `Rp ${displayHargaMin.toLocaleString("id-ID")}/bulan`) : "Harga belum diisi"}</p>
                  {varians.length > 0 && (
                    <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3">
                      {varians.map((item, index) => (
                        <div key={`${item.nama_varian}-${index}`} className="text-sm text-slate-600">
                          {(item.image_files ?? []).length > 0 && (
                            <div className="mb-2 grid grid-cols-2 gap-2">
                              {(item.image_files ?? []).slice(0, 4).map((file, fileIndex) => (
                                <img key={`${file.name}-${fileIndex}`} src={URL.createObjectURL(file)} alt={item.nama_varian || `Varian ${index + 1}`} className="h-20 w-full rounded-lg object-cover" />
                              ))}
                            </div>
                          )}
                          <p className="font-medium text-slate-900">{item.nama_varian || `Varian ${index + 1}`}</p>
                          <p>{item.harga ? `Rp ${Number(item.harga).toLocaleString("id-ID")}` : "Harga belum diisi"}{item.fasilitas.length > 0 ? ` - ${item.fasilitas.join(", ")}` : ""}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-sm font-medium text-slate-700">Preview Foto Detail</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {detailPreviewUrls.map((preview, index) => (
                    <div key={preview} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                      <img src={preview} alt={`Preview detail ${index + 1}`} className="h-24 w-full object-cover" />
                    </div>
                  ))}
                  {detailPreviewUrls.length === 0 && <div className="col-span-3 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">Belum ada foto detail yang dipilih.</div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
