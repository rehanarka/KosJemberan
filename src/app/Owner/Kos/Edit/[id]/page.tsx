"use client";

import { GetKosById, GetKosPembayaran, GetKosPhotos, GetKosVarians, KosForm, KosItem, KosPembayaranItem, KosPhoto, KosVarian, UpdateKos } from "@/app/services/kos";
import OwnerSidebar from "@/components/ownerSidebar";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const fasilitasOptions = ["WiFi", "Kamar Mandi Dalam", "Parkir Mobil", "Lemari", "Meja Belajar", "Bebas Jam Malam", "Free Listrik", "Pet Friendly", "Dapur Pribadi", "Balcon Pribadi", "Kamar Mandi Luar", "AC", "Kipas Angin", "TV", "Mesin Cuci"];

type EditKosFormState = Omit<KosForm, "harga" | "nominal_pembayaran" | "varian_kamar"> & {
  harga: string;
  nominal_pembayaran: string;
};

type VarianFormState = Omit<KosVarian, "harga"> & {
  harga: string;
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
  fasilitas: [],
};

function normalizeWhatsappNumber(value: string) {
  return value.replace("https://wa.me/", "").trim();
}

const createInitialVarian = (): VarianFormState => ({
  nama_varian: "",
  harga: "",
  fasilitas: [],
  image_file: null,
  image_files: [],
  image_url: null,
  image_urls: [],
  old_image_url: null,
  old_image_urls: [],
  deleted_image_urls: [],
  remove_image: false,
});

export default function OwnerEditKosPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<"success" | "error" | "">("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [varians, setVarians] = useState<VarianFormState[]>([]);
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
  const variantHargaList = varians.map((item) => Number(item.harga || 0)).filter((item) => item > 0);
  const displayHargaMin = variantHargaList.length > 0 ? Math.min(...variantHargaList) : Number(form.harga || 0);
  const displayHargaMax = variantHargaList.length > 0 ? Math.max(...variantHargaList) : Number(form.harga || 0);

  useEffect(() => {
    const loadKos = async () => {
      if (!params?.id) return;

      const [{ data: kosData, error: kosError }, { data: pembayaranData, error: pembayaranError }, { data: photoData, error: photoError }, { data: varianData, error: varianError }] = await Promise.all([
        GetKosById(params.id, true),
        GetKosPembayaran(params.id),
        GetKosPhotos(params.id),
        GetKosVarians(params.id),
      ]);

      if (kosError || !kosData) {
        setStatus("error");
        setMessage(kosError?.message || "Data kos tidak ditemukan.");
        setIsLoading(false);
        return;
      }

      if (photoError) setMessage(photoError.message || "Foto detail gagal dimuat.");
      if (pembayaranError) setMessage(pembayaranError.message || "Data biaya tayang gagal dimuat.");
      if (varianError) setMessage(varianError.message || "Data varian kamar gagal dimuat.");

      setCurrentKos(kosData);
      setCurrentPembayaran(pembayaranData);
      setCurrentPhotos(photoData);
      setVarians(varianData.map((item) => ({
        id: item.id,
        kos_id: item.kos_id,
        nama_varian: item.nama_varian,
        harga: String(item.harga),
        fasilitas: item.fasilitas,
        image_url: item.image_url ?? null,
        image_urls: item.image_urls ?? (item.image_url ? [item.image_url] : []),
        old_image_url: item.image_url ?? null,
        old_image_urls: item.image_urls ?? (item.image_url ? [item.image_url] : []),
        image_file: null,
        image_files: [],
        deleted_image_urls: [],
        remove_image: false,
        urutan: item.urutan,
      })));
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
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? {
      ...item,
      image_files: files,
      image_file: files[0] ?? null,
      old_image_url: item.old_image_url ?? item.image_url ?? null,
      old_image_urls: item.old_image_urls ?? item.image_urls ?? (item.image_url ? [item.image_url] : []),
      remove_image: false,
    } : item));
  };

  const removeVarianImage = (index: number, imageUrl?: string) => {
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? {
      ...item,
      image_url: imageUrl && item.image_url === imageUrl ? null : item.image_url,
      image_urls: imageUrl ? (item.image_urls ?? []).filter((url) => url !== imageUrl) : [],
      image_file: imageUrl ? item.image_file : null,
      image_files: imageUrl ? item.image_files : [],
      old_image_url: item.old_image_url ?? item.image_url ?? null,
      old_image_urls: item.old_image_urls ?? item.image_urls ?? (item.image_url ? [item.image_url] : []),
      deleted_image_urls: imageUrl ? [...(item.deleted_image_urls ?? []), imageUrl] : [...(item.deleted_image_urls ?? []), ...(item.image_urls ?? (item.image_url ? [item.image_url] : []))],
      remove_image: !imageUrl,
    } : item));
  };

  const handleVarianFasilitasChange = (index: number, value: string) => {
    setVarians((prev) => prev.map((item, itemIndex) => itemIndex === index ? {
      ...item,
      fasilitas: item.fasilitas.includes(value) ? item.fasilitas.filter((fasilitas) => fasilitas !== value) : [...item.fasilitas, value],
    } : item));
  };

  const toggleDeletePhoto = (photoId: string) => {
    setDeletedPhotoIds((prev) => prev.includes(photoId) ? prev.filter((item) => item !== photoId) : [...prev, photoId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!form.nama_kos || (!form.harga && varians.length === 0) || !form.alamat || !form.jarak_kampus || !form.kampus_terdekat || !form.kecamatan || !form.kontak_pemilik || (form.tipe_pembayaran !== "Trial" && !form.nominal_pembayaran)) {
      setStatus("error");
      setMessage("Semua kolom utama termasuk biaya tayang wajib diisi.");
      return;
    }

    if (varians.some((item) => !item.nama_varian.trim() || !item.harga)) {
      setStatus("error");
      setMessage("Semua varian kamar harus punya nama dan harga.");
      return;
    }

    setIsSaving(true);
    setStatus("");
    setMessage("");

    const payload: KosForm = {
      nama_kos: form.nama_kos,
      kategori_kos: form.kategori_kos,
      harga: Number(form.harga || 0),
      jarak_kampus: form.jarak_kampus,
      alamat: form.alamat,
      kampus_terdekat: form.kampus_terdekat,
      kecamatan: form.kecamatan,
      kontak_pemilik: form.kontak_pemilik,
      tipe_pembayaran: form.tipe_pembayaran,
      nominal_pembayaran: form.tipe_pembayaran === "Trial" ? 0 : Number(form.nominal_pembayaran),
      fasilitas: form.fasilitas,
      varian_kamar: varians.map((item) => ({
        id: item.id,
        kos_id: item.kos_id,
        nama_varian: item.nama_varian,
        harga: Number(item.harga),
        fasilitas: item.fasilitas,
        image_url: item.remove_image ? null : item.image_url ?? null,
        image_urls: item.remove_image ? [] : item.image_urls ?? (item.image_url ? [item.image_url] : []),
        image_files: item.image_files ?? [],
        image_file: item.image_files?.[0] ?? item.image_file ?? null,
        old_image_url: item.old_image_url ?? null,
        old_image_urls: item.old_image_urls ?? [],
        deleted_image_urls: item.deleted_image_urls ?? [],
        remove_image: item.remove_image ?? false,
        urutan: item.urutan,
      })),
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

    const [{ data: kosData }, { data: pembayaranData }, { data: photoData }, { data: varianData }] = await Promise.all([
      GetKosById(params.id, true),
      GetKosPembayaran(params.id),
      GetKosPhotos(params.id),
      GetKosVarians(params.id),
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
      setVarians(varianData.map((item) => ({
        id: item.id,
        kos_id: item.kos_id,
        nama_varian: item.nama_varian,
        harga: String(item.harga),
        fasilitas: item.fasilitas,
        image_url: item.image_url ?? null,
        image_urls: item.image_urls ?? (item.image_url ? [item.image_url] : []),
        old_image_url: item.image_url ?? null,
        old_image_urls: item.image_urls ?? (item.image_url ? [item.image_url] : []),
        image_file: null,
        image_files: [],
        deleted_image_urls: [],
        remove_image: false,
        urutan: item.urutan,
      })));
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
                <p className="mt-2 text-sm text-slate-500">Perbarui data kos, varian kamar, cover, dan foto detail dari sini.</p>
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
                    <label className="text-sm font-medium text-slate-700">Harga Dasar / Bulan</label>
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
                    <label className="text-sm font-medium text-slate-700">Fasilitas Umum</label>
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
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">Varian Kamar</h2>
                        <p className="mt-1 text-sm text-slate-500">Atur pilihan kamar kalau satu tempat punya harga atau fasilitas yang berbeda.</p>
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
                              <input value={varian.nama_varian} onChange={(e) => handleVarianChange(index, "nama_varian", e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-slate-700">Harga Varian</label>
                              <input value={varian.harga} onChange={(e) => handleVarianChange(index, "harga", e.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100" />
                            </div>
                          </div>
                          <div className="mt-4 rounded-xl border border-slate-200 p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <label className="text-sm font-medium text-slate-700">Foto Varian</label>
                              {((varian.image_urls ?? []).length > 0 || (varian.image_files ?? []).length > 0 || varian.image_file) && (
                                <button type="button" onClick={() => removeVarianImage(index)} className="text-sm font-medium text-red-600 hover:cursor-pointer">Hapus semua foto varian</button>
                              )}
                            </div>
                            <input type="file" accept="image/*" multiple onChange={(e) => handleVarianImagesChange(index, Array.from(e.target.files ?? []))} className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-[#00885D]" />
                            {((varian.image_urls ?? []).length > 0 || (varian.image_files ?? []).length > 0) && (
                              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {(varian.image_urls ?? []).map((imageUrl) => (
                                  <div key={imageUrl} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                    <img src={imageUrl} alt={varian.nama_varian || `Varian ${index + 1}`} className="h-24 w-full object-cover" />
                                    <button type="button" onClick={() => removeVarianImage(index, imageUrl)} className="w-full bg-white px-2 py-1.5 text-xs font-medium text-red-600 hover:cursor-pointer">Hapus</button>
                                  </div>
                                ))}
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
                    <p className="mt-2 text-sm text-slate-500">{form.fasilitas.length > 0 ? form.fasilitas.join(", ") : "Fasilitas umum belum dipilih"}</p>
                    <p className="mt-2 text-sm text-slate-500">{form.tipe_pembayaran ? `${form.tipe_pembayaran} - ${form.nominal_pembayaran ? `Rp ${Number(form.nominal_pembayaran).toLocaleString("id-ID")}` : "Nominal belum diisi"}` : "Biaya tayang belum diatur"}</p>
                    <p className="mt-3 font-bold text-[#00885D]">{displayHargaMin > 0 ? (displayHargaMin !== displayHargaMax ? `Rp ${displayHargaMin.toLocaleString("id-ID")} - Rp ${displayHargaMax.toLocaleString("id-ID")}/bulan` : `Rp ${displayHargaMin.toLocaleString("id-ID")}/bulan`) : "Harga belum diisi"}</p>
                    {currentPembayaran?.tanggal_jatuh_tempo && <p className="mt-2 text-xs text-slate-500">Jatuh tempo saat ini: {new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(currentPembayaran.tanggal_jatuh_tempo))}</p>}
                    {varians.length > 0 && (
                      <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3">
                        {varians.map((item, index) => (
                          <div key={`${item.nama_varian}-${index}`} className="text-sm text-slate-600">
                            {((item.image_urls ?? []).length > 0 || (item.image_files ?? []).length > 0) && (
                              <div className="mb-2 grid grid-cols-2 gap-2">
                                {(item.image_urls ?? []).slice(0, 4).map((imageUrl) => (
                                  <img key={imageUrl} src={imageUrl} alt={item.nama_varian || `Varian ${index + 1}`} className="h-20 w-full rounded-lg object-cover" />
                                ))}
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
