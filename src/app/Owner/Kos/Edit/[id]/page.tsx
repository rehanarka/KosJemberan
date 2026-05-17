"use client";

import { GetKosById, GetKosPembayaran, GetKosPhotos, KosForm, KosItem, KosPembayaranItem, KosPhoto, UpdateKos } from "@/app/services/kos";
import OwnerSidebar from "@/components/ownerSidebar";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const fasilitasOptions = ["WiFi", "Kamar Mandi Dalam", "Parkir Mobil", "Lemari", "Meja Belajar", "Bebas Jam Malam", "Free Listrik", "Pet Friendly", "Dapur Pribadi", "Balcon Pribadi", "Kamar Mandi Luar", "AC", "Kipas Angin", "TV", "Mesin Cuci"];

type EditKosFormState = Omit<KosForm, "harga" | "nominal_pembayaran"> & {
  harga: string;
  nominal_pembayaran: string;
};

const initialForm: EditKosFormState = {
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
  fasilitas: [] as string[],
};

function normalizeWhatsappNumber(value: string) {
  return value.replace("https://wa.me/", "").trim();
}

export default function OwnerEditKosPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<"success" | "error" | "">("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [currentKos, setCurrentKos] = useState<KosItem | null>(null);
  const [currentPembayaran, setCurrentPembayaran] = useState<KosPembayaranItem | null>(null);
  const [currentPhotos, setCurrentPhotos] = useState<KosPhoto[]>([]);
  const [deletedPhotoIds, setDeletedPhotoIds] = useState<string[]>([]);
  const [coverAction, setCoverAction] = useState<"keep" | "remove" | "replace">("keep");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [newDetailImages, setNewDetailImages] = useState<File[]>([]);

  const coverPreviewUrl = useMemo(() => coverFile ? URL.createObjectURL(coverFile) : "", [coverFile]);
  const newDetailPreviewUrls = useMemo(() => newDetailImages.map((file) => URL.createObjectURL(file)), [newDetailImages]);
  const visibleCurrentPhotos = currentPhotos.filter((photo) => !deletedPhotoIds.includes(photo.id));
  const displayCover = coverAction === "remove" ? "" : coverPreviewUrl || currentKos?.image || "";

  useEffect(() => {
    const loadKos = async () => {
      if (!params?.id) return;

      const [{ data: kosData, error: kosError }, { data: pembayaranData, error: pembayaranError }, { data: photoData, error: photoError }] = await Promise.all([
        GetKosById(params.id, true),
        GetKosPembayaran(params.id),
        GetKosPhotos(params.id),
      ]);

      if (kosError || !kosData) {
        setStatus("error");
        setMessage(kosError?.message || "Data kos tidak ditemukan.");
        setIsLoading(false);
        return;
      }

      if (photoError) {
        setStatus("error");
        setMessage(photoError.message || "Foto detail gagal dimuat.");
      }

      if (pembayaranError) {
        setStatus("error");
        setMessage(pembayaranError.message || "Data biaya tayang gagal dimuat.");
      }

      setCurrentKos(kosData);
      setCurrentPembayaran(pembayaranData);
      setCurrentPhotos(photoData);
      setForm({
        nama_kos: kosData.nama_kos,
        kategori_kos: kosData.kategori_kos,
        harga: String(kosData.harga),
        jarak_kampus: kosData.jarak_kampus,
        alamat: kosData.alamat,
        kampus_terdekat: kosData.kampus_terdekat,
        kecamatan: kosData.kecamatan,
        kontak_pemilik: normalizeWhatsappNumber(kosData.kontak_pemilik || ""),
        tipe_pembayaran: (pembayaranData?.tipe_pembayaran as typeof initialForm.tipe_pembayaran) || "Bulanan",
        nominal_pembayaran: pembayaranData?.nominal_pembayaran ? String(pembayaranData.nominal_pembayaran) : "",
        fasilitas: kosData.fasilitas,
      });
      setIsLoading(false);
    };

    loadKos();
  }, [params?.id]);

  const handleChange = (field: keyof typeof initialForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFasilitasChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      fasilitas: prev.fasilitas.includes(value) ? prev.fasilitas.filter((item) => item !== value) : [...prev.fasilitas, value],
    }));
  };

  const toggleDeletePhoto = (photoId: string) => {
    setDeletedPhotoIds((prev) => prev.includes(photoId) ? prev.filter((item) => item !== photoId) : [...prev, photoId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!form.nama_kos || !form.harga || !form.alamat || !form.jarak_kampus || !form.kampus_terdekat || !form.kecamatan || !form.kontak_pemilik || (form.tipe_pembayaran !== "Trial" && !form.nominal_pembayaran)) {
      setStatus("error");
      setMessage("Semua kolom utama termasuk biaya tayang wajib diisi.");
      return;
    }

    setIsSaving(true);
    setStatus("");
    setMessage("");

    const payload: KosForm = {
      nama_kos: form.nama_kos,
      kategori_kos: form.kategori_kos,
      harga: Number(form.harga),
      jarak_kampus: form.jarak_kampus,
      alamat: form.alamat,
      kampus_terdekat: form.kampus_terdekat,
      kecamatan: form.kecamatan,
      kontak_pemilik: form.kontak_pemilik,
      tipe_pembayaran: form.tipe_pembayaran,
      nominal_pembayaran: form.tipe_pembayaran === "Trial" ? 0 : Number(form.nominal_pembayaran),
      fasilitas: form.fasilitas,
    };

    const { error } = await UpdateKos(params.id, payload, {
      coverAction,
      coverFile,
      deletedPhotoIds,
      newDetailImages,
    });

    if (error) {
      setStatus("error");
      setMessage(error.message || "Update kos gagal.");
      setIsSaving(false);
      return;
    }

    setStatus("success");
    setMessage("Data kos berhasil diperbarui.");
    setDeletedPhotoIds([]);
    setNewDetailImages([]);
    setCoverFile(null);
    setCoverAction("keep");

    const [{ data: kosData }, { data: pembayaranData }, { data: photoData }] = await Promise.all([
      GetKosById(params.id, true),
      GetKosPembayaran(params.id),
      GetKosPhotos(params.id),
    ]);

    if (kosData) {
      setCurrentKos(kosData);
      setCurrentPembayaran(pembayaranData);
      setForm({
        nama_kos: kosData.nama_kos,
        kategori_kos: kosData.kategori_kos,
        harga: String(kosData.harga),
        jarak_kampus: kosData.jarak_kampus,
        alamat: kosData.alamat,
        kampus_terdekat: kosData.kampus_terdekat,
        kecamatan: kosData.kecamatan,
        kontak_pemilik: normalizeWhatsappNumber(kosData.kontak_pemilik || ""),
        tipe_pembayaran: (pembayaranData?.tipe_pembayaran as typeof initialForm.tipe_pembayaran) || "Bulanan",
        nominal_pembayaran: pembayaranData?.nominal_pembayaran ? String(pembayaranData.nominal_pembayaran) : "",
        fasilitas: kosData.fasilitas,
      });
    }

    setCurrentPhotos(photoData);
    setIsSaving(false);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="flex flex-col gap-6 px-4 py-6 lg:pl-[284px] lg:pr-6">
        <OwnerSidebar />
        <div className="mt-2 flex-1 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">Edit Kos</h1>
                <p className="mt-2 text-sm text-slate-500">Perbarui data kos, ganti cover, dan kelola foto detail dari sini.</p>
              </div>
              <button type="button" onClick={() => router.push("/Owner/Dashboard")} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                Kembali
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="space-y-4">
                <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-100"></div>
                <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100"></div>
                <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100"></div>
                <div className="h-48 w-full animate-pulse rounded-2xl bg-slate-100"></div>
              </div>
            </div>
          ) : currentKos ? (
            <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
              <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-700">Nama Kos</label>
                    <input value={form.nama_kos} onChange={(e) => handleChange("nama_kos", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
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
                    <input value={form.harga} onChange={(e) => handleChange("harga", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Jarak Kampus</label>
                    <input value={form.jarak_kampus} onChange={(e) => handleChange("jarak_kampus", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Kampus Terdekat</label>
                    <input value={form.kampus_terdekat} onChange={(e) => handleChange("kampus_terdekat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Nomor Handphone Pemilik</label>
                    <input value={form.kontak_pemilik} onChange={(e) => handleChange("kontak_pemilik", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Kecamatan</label>
                    <input value={form.kecamatan} onChange={(e) => handleChange("kecamatan", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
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
                    <input value={form.tipe_pembayaran === "Trial" ? "0" : form.nominal_pembayaran} disabled={form.tipe_pembayaran === "Trial"} onChange={(e) => handleChange("nominal_pembayaran", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50 disabled:text-slate-400" />
                    <p className="mt-2 text-xs text-slate-500">{form.tipe_pembayaran === "Trial" ? "Trial otomatis gratis saat data disimpan." : "Jatuh tempo pembayaran pemilik berikutnya akan dihitung ulang otomatis dari tipe tagihan saat perubahan disimpan."}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-700">Alamat</label>
                    <input value={form.alamat} onChange={(e) => handleChange("alamat", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-700">Fasilitas</label>
                    <div className="mt-3 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
                      {fasilitasOptions.map((item) => (
                        <label key={item} className="flex items-center gap-2 text-sm text-slate-700">
                          <input type="checkbox" checked={form.fasilitas.includes(item)} onChange={() => handleFasilitasChange(item)} className="h-4 w-4 accent-[#00885D]" />
                          <span>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">Foto Cover</h2>
                        <p className="mt-1 text-sm text-slate-500">Bisa tetap dipakai, diganti dengan cover baru, atau dihapus.</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => { setCoverAction("keep"); setCoverFile(null); }} className={`rounded-lg px-3 py-2 text-sm hover:cursor-pointer ${coverAction === "keep" ? "bg-emerald-50 text-[#00885D]" : "border border-slate-200 text-slate-600"}`}>Pakai yang sekarang</button>
                        <button type="button" onClick={() => setCoverAction("remove")} className={`rounded-lg px-3 py-2 text-sm hover:cursor-pointer ${coverAction === "remove" ? "bg-red-50 text-red-600" : "border border-slate-200 text-slate-600"}`}>Hapus cover</button>
                      </div>
                    </div>
                    <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0] ?? null; setCoverFile(file); setCoverAction(file ? "replace" : "keep"); }} className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                  </div>

                  <div className="col-span-2 rounded-2xl border border-slate-200 p-4">
                    <h2 className="text-sm font-semibold text-slate-900">Foto Detail Saat Ini</h2>
                    <p className="mt-1 text-sm text-slate-500">Klik hapus pada foto yang ingin dibuang dari detail kos.</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {currentPhotos.length > 0 ? currentPhotos.map((photo) => {
                        const markedDelete = deletedPhotoIds.includes(photo.id);
                        return (
                          <div key={photo.id} className={`overflow-hidden rounded-xl border ${markedDelete ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}`}>
                            <img src={photo.image_url} alt="Foto detail kos" className={`h-32 w-full object-cover ${markedDelete ? "opacity-40" : ""}`} />
                            <div className="p-3">
                              <button type="button" onClick={() => toggleDeletePhoto(photo.id)} className={`w-full rounded-lg px-3 py-2 text-sm font-medium hover:cursor-pointer ${markedDelete ? "bg-slate-900 text-white" : "border border-red-200 text-red-600"}`}>
                                {markedDelete ? "Batalkan Hapus" : "Hapus Foto"}
                              </button>
                            </div>
                          </div>
                        );
                      }) : <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">Belum ada foto detail tersimpan.</div>}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-700">Tambah Foto Detail Baru</label>
                    <input type="file" accept="image/*" multiple onChange={(e) => setNewDetailImages(Array.from(e.target.files ?? []))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button type="submit" disabled={isSaving} className="rounded-xl bg-[#00885D] px-5 py-3 text-sm font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                    {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                  <button type="button" onClick={() => router.push("/Owner/Dashboard")} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:cursor-pointer hover:bg-slate-50">
                    Batal
                  </button>
                </div>

                {message && <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${status === "success" ? "bg-emerald-50 text-[#00885D]" : "bg-red-50 text-red-600"}`}>{message}</p>}
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Preview Update</h2>
                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex h-64 items-center justify-center bg-slate-100 text-sm text-slate-400">
                    {displayCover ? <img src={displayCover} alt={form.nama_kos || "Preview cover kos"} className="h-full w-full object-cover" /> : "Cover kos dihapus / belum dipilih"}
                  </div>
                  <div className="p-4">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-[#00885D]">{form.kategori_kos}</span>
                    <h3 className="mt-3 text-lg font-semibold text-slate-900">{form.nama_kos || "Nama kos akan muncul di sini"}</h3>
                    <p className="mt-1 text-sm text-slate-500">{form.jarak_kampus || "Jarak kampus"}</p>
                    <p className="mt-1 text-sm text-slate-500">{form.alamat || "Alamat lengkap kos"}</p>
                    <p className="mt-2 text-sm text-slate-500">{form.fasilitas.length > 0 ? form.fasilitas.join(", ") : "Fasilitas belum dipilih"}</p>
                    <p className="mt-2 text-sm text-slate-500">{form.tipe_pembayaran ? `${form.tipe_pembayaran} • ${form.nominal_pembayaran ? `Rp ${Number(form.nominal_pembayaran).toLocaleString("id-ID")}` : "Nominal belum diisi"}` : "Biaya tayang belum diatur"}</p>
                    <p className="mt-3 font-bold text-[#00885D]">{form.harga ? `Rp ${Number(form.harga).toLocaleString("id-ID")}/bulan` : "Harga belum diisi"}</p>
                    {currentPembayaran?.tanggal_jatuh_tempo && <p className="mt-2 text-xs text-slate-500">Jatuh tempo saat ini: {new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(currentPembayaran.tanggal_jatuh_tempo))}</p>}
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-sm font-medium text-slate-700">Foto Detail Tersisa</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {visibleCurrentPhotos.map((photo) => (
                      <div key={photo.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img src={photo.image_url} alt="Foto detail saat ini" className="h-24 w-full object-cover" />
                      </div>
                    ))}
                    {visibleCurrentPhotos.length === 0 && <div className="col-span-2 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">Tidak ada foto detail tersisa.</div>}
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-sm font-medium text-slate-700">Foto Detail Baru</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {newDetailPreviewUrls.map((preview, index) => (
                      <div key={preview} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img src={preview} alt={`Preview foto baru ${index + 1}`} className="h-24 w-full object-cover" />
                      </div>
                    ))}
                    {newDetailPreviewUrls.length === 0 && <div className="col-span-2 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">Belum ada foto detail baru.</div>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-slate-500">
              Data kos yang ingin diedit tidak ditemukan.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
