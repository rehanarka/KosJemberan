import { createClient } from "@/utils/supabase/client";

export type KosItem = {
  id: string;
  pemilik_id?: string | null;
  status_listing?: "aktif" | "nonaktif" | null;
  nama_kos: string;
  kategori_kos: string;
  harga: number;
  harga_min?: number;
  harga_max?: number;
  jarak_kampus: string;
  alamat: string;
  kampus_terdekat: string;
  kecamatan: string;
  fasilitas: string[];
  varian_kamar?: KosVarian[];
  image: string;
  kontak_pemilik: string;
  created_at?: string | null;
};

export type TipePembayaran = "Bulanan" | "Tahunan" | "DP" | "Trial" | "Lainnya";

export type KosVarian = {
  id?: string;
  kos_id?: string;
  nama_varian: string;
  harga: number;
  fasilitas: string[];
  image_url?: string | null;
  image_urls?: string[];
  image_file?: File | null;
  image_files?: File[];
  old_image_url?: string | null;
  old_image_urls?: string[];
  deleted_image_urls?: string[];
  remove_image?: boolean;
  urutan?: number | null;
};

export type KosForm = {
  nama_kos: string;
  kategori_kos: string;
  harga: number;
  jarak_kampus: string;
  alamat: string;
  kampus_terdekat: string;
  kecamatan: string;
  kontak_pemilik: string;
  fasilitas: string[];
  varian_kamar?: KosVarian[];
  tipe_pembayaran: TipePembayaran;
  nominal_pembayaran: number;
};

export type KosPhoto = {
  id: string;
  kos_id: string;
  image_url: string;
  tipe_foto?: string | null;
  urutan?: number | null;
};

export type SaveKosItem = {
  id: string;
  user_id: string;
  kos_id: string;
  created_at?: string | null;
};

export type SavedKosCardItem = KosItem & {
  save_id: string;
  saved_at?: string | null;
};

export type KosPembayaranItem = {
  id: string;
  kos_id: string;
  periode_label: string | null;
  tanggal_jatuh_tempo: string | null;
  tanggal_pembayaran: string | null;
  tipe_pembayaran: string | null;
  nominal_pembayaran: number | null;
  status_pembayaran: string | null;
  catatan?: string | null;
  created_at?: string | null;
};

export type OwnerReportItem = {
  id: string;
  kos_id: string;
  nama_kos: string;
  kategori_kos: string;
  harga: number;
  tanggal_jatuh_tempo: string | null;
  tanggal_pembayaran: string | null;
  tipe_pembayaran: string | null;
  selang_hari: number | null;
  nominal_pembayaran: number | null;
  status_pembayaran: string | null;
  created_at?: string | null;
};

type UpdateKosOptions = {
  coverAction: "keep" | "remove" | "replace";
  coverFile?: File | null;
  deletedPhotoIds?: string[];
  newDetailImages?: File[];
};

const uploadKosImage = async (supabase: ReturnType<typeof createClient>, file: File, filePrefix: string) => {
  const fileExt = file.name.split(".").pop();
  const fileName = `${filePrefix}-${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
  const filePath = `kos/${fileName}`;
  const { error: uploadError } = await supabase.storage.from("gambarKos").upload(filePath, file);

  if (uploadError) {
    return { publicUrl: null, error: { ...uploadError, message: `Upload gambar gagal: ${uploadError.message}` } };
  }

  const { data: publicUrlData } = supabase.storage.from("gambarKos").getPublicUrl(filePath);
  return { publicUrl: publicUrlData.publicUrl, error: null };
};

const extractStoragePath = (publicUrl: string) => {
  const marker = "/storage/v1/object/public/gambarKos/";
  const index = publicUrl.indexOf(marker);
  if (index === -1) return null;
  return publicUrl.slice(index + marker.length);
};

const addDays = (date: Date, amount: number) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return nextDate;
};

const addMonths = (date: Date, amount: number) => {
  const nextDate = new Date(date);
  nextDate.setMonth(nextDate.getMonth() + amount);
  return nextDate;
};

const addYears = (date: Date, amount: number) => {
  const nextDate = new Date(date);
  nextDate.setFullYear(nextDate.getFullYear() + amount);
  return nextDate;
};

const formatDateOnly = (date: Date) => date.toISOString().split("T")[0];

const normalizeDate = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const getNextDueDate = (tipePembayaran: string, baseDate = new Date()) => {
  const normalizedBaseDate = normalizeDate(baseDate);
  let dueDate: Date | null = null;

  if (tipePembayaran === "Bulanan") {
    dueDate = addMonths(normalizedBaseDate, 1);
  } else if (tipePembayaran === "Tahunan") {
    dueDate = addYears(normalizedBaseDate, 1);
  } else if (tipePembayaran === "DP") {
    dueDate = addDays(normalizedBaseDate, 14);
  } else if (tipePembayaran === "Trial") {
    dueDate = addDays(normalizedBaseDate, 14);
  } else if (tipePembayaran === "Lainnya") {
    dueDate = addDays(normalizedBaseDate, 30);
  }

  return dueDate;
};

const sortVarians = (varians: KosVarian[]) => [...varians].sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));
const getHargaDisplay = (harga: number, varians: KosVarian[] = []) => {
  if (varians.length === 0) {
    return { harga, harga_min: harga, harga_max: harga };
  }

  const hargaList = [
    Number(harga ?? 0),
    ...varians.map((item) => Number(item.harga ?? 0)),
  ].filter((item) => item > 0);

  if (hargaList.length === 0) {
    return { harga, harga_min: harga, harga_max: harga };
  }

  return {
    harga: Math.min(...hargaList),
    harga_min: Math.min(...hargaList),
    harga_max: Math.max(...hargaList),
  };
};

const buildPembayaranPayload = (kos: KosForm, baseDate = new Date()) => {
  let dueDate: Date | null = null;
  let periodeLabel = "Pembayaran aktif";

  if (kos.tipe_pembayaran === "Bulanan") {
    dueDate = getNextDueDate(kos.tipe_pembayaran, baseDate);
    periodeLabel = `Periode ${new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(baseDate)}`;
  } else if (kos.tipe_pembayaran === "Tahunan") {
    dueDate = getNextDueDate(kos.tipe_pembayaran, baseDate);
    periodeLabel = `Periode ${baseDate.getFullYear()}`;
  } else if (kos.tipe_pembayaran === "DP") {
    dueDate = getNextDueDate(kos.tipe_pembayaran, baseDate);
    periodeLabel = "Pembayaran DP";
  } else if (kos.tipe_pembayaran === "Trial") {
    dueDate = getNextDueDate(kos.tipe_pembayaran, baseDate);
    periodeLabel = "Masa trial";
  } else if (kos.tipe_pembayaran === "Lainnya") {
    dueDate = getNextDueDate(kos.tipe_pembayaran, baseDate);
    periodeLabel = "Pembayaran fleksibel";
  }

  return {
    periode_label: periodeLabel,
    tanggal_jatuh_tempo: dueDate ? formatDateOnly(dueDate) : null,
    tipe_pembayaran: kos.tipe_pembayaran,
    nominal_pembayaran: kos.tipe_pembayaran === "Trial" ? 0 : kos.nominal_pembayaran,
  };
};

const normalizeVarians = (varians: KosVarian[] = []) =>
  varians
    .map((item, index) => ({
      ...item,
      nama_varian: item.nama_varian.trim(),
      harga: Number(item.harga ?? 0),
      fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas : [],
      image_url: item.remove_image ? null : item.image_url ?? null,
      image_urls: item.remove_image ? [] : Array.isArray(item.image_urls) ? item.image_urls : item.image_url ? [item.image_url] : [],
      image_file: item.image_file ?? null,
      image_files: Array.isArray(item.image_files) ? item.image_files : item.image_file ? [item.image_file] : [],
      old_image_url: item.old_image_url ?? null,
      old_image_urls: Array.isArray(item.old_image_urls) ? item.old_image_urls : item.old_image_url ? [item.old_image_url] : [],
      deleted_image_urls: Array.isArray(item.deleted_image_urls) ? item.deleted_image_urls : [],
      remove_image: item.remove_image ?? false,
      urutan: index + 1,
    }))
    .filter((item) => item.nama_varian !== "" && item.harga > 0);

const buildKosPayload = (kos: KosForm) => {
  const normalizedVarians = normalizeVarians(kos.varian_kamar);
  const hargaDisplay = getHargaDisplay(kos.harga, normalizedVarians);

  return {
    normalizedVarians,
    kosPayload: {
      nama_kos: kos.nama_kos,
      kategori_kos: kos.kategori_kos,
      harga: hargaDisplay.harga,
      jarak_kampus: kos.jarak_kampus,
      alamat: kos.alamat,
      kampus_terdekat: kos.kampus_terdekat,
      kecamatan: kos.kecamatan,
      fasilitas: kos.fasilitas,
      kontak_pemilik: `https://wa.me/${kos.kontak_pemilik}`,
    },
  };
};

const syncKosVarians = async (supabase: ReturnType<typeof createClient>, kosId: string, varians: KosVarian[]) => {
  const { data: existingRows } = await supabase.from("kos_varian").select("image_url,image_urls").eq("kos_id", kosId);
  const existingImageUrls = (existingRows ?? []).flatMap((item: any) => Array.isArray(item.image_urls) && item.image_urls.length > 0 ? item.image_urls : item.image_url ? [item.image_url] : []).filter(Boolean);
  const nextImageUrls = new Set<string>();
  const rows = [];

  for (const [index, item] of varians.entries()) {
    const deletedUrls = new Set(item.deleted_image_urls ?? []);
    const keptImageUrls = item.remove_image ? [] : (item.image_urls ?? (item.image_url ? [item.image_url] : [])).filter((url) => !deletedUrls.has(url));
    const imageUrls = [...keptImageUrls];

    if (item.image_file) {
      const { publicUrl, error } = await uploadKosImage(supabase, item.image_file, `${kosId}-varian-${index + 1}`);
      if (error) {
        return { error: { ...error, message: `Upload foto varian gagal: ${error.message}` } };
      }
      imageUrls.push(publicUrl);
    }

    for (const [imageIndex, file] of (item.image_files ?? []).entries()) {
      const { publicUrl, error } = await uploadKosImage(supabase, file, `${kosId}-varian-${index + 1}-${imageIndex + 1}`);
      if (error) {
        return { error: { ...error, message: `Upload foto varian gagal: ${error.message}` } };
      }
      imageUrls.push(publicUrl);
    }

    for (const imageUrl of imageUrls) {
      nextImageUrls.add(imageUrl);
    }

    rows.push({
      kos_id: kosId,
      nama_varian: item.nama_varian,
      harga: item.harga,
      fasilitas: item.fasilitas,
      image_url: imageUrls[0] || null,
      image_urls: imageUrls,
      urutan: item.urutan ?? index + 1,
    });
  }

  const { error: deleteError } = await supabase.from("kos_varian").delete().eq("kos_id", kosId);

  if (deleteError) {
    return { error: { ...deleteError, message: `Hapus varian lama gagal: ${deleteError.message}` } };
  }

  if (varians.length === 0) {
    await Promise.all(existingImageUrls.map((url) => deleteKosImage(supabase, url)));
    return { error: null };
  }

  const { error: insertError } = await supabase.from("kos_varian").insert(rows);

  if (insertError) {
    return { error: { ...insertError, message: `Simpan varian kamar gagal: ${insertError.message}` } };
  }

  const imagesToDelete = existingImageUrls.filter((url) => !nextImageUrls.has(url));
  await Promise.all(imagesToDelete.map((url) => deleteKosImage(supabase, url)));

  return { error: null };
};

const mapKosPembayaranItem = (item: any): KosPembayaranItem => ({
  id: String(item.id),
  kos_id: String(item.kos_id ?? ""),
  periode_label: item.periode_label ?? null,
  tanggal_jatuh_tempo: item.tanggal_jatuh_tempo ?? null,
  tanggal_pembayaran: item.tanggal_pembayaran ?? null,
  tipe_pembayaran: item.tipe_pembayaran ?? null,
  nominal_pembayaran: typeof item.nominal_pembayaran === "number" ? item.nominal_pembayaran : item.nominal_pembayaran ? Number(item.nominal_pembayaran) : null,
  status_pembayaran: item.status_pembayaran ?? null,
  catatan: item.catatan ?? null,
  created_at: item.created_at ?? null,
});

const mapKosVarianItem = (item: any): KosVarian => ({
  id: item.id ? String(item.id) : undefined,
  kos_id: item.kos_id ? String(item.kos_id) : undefined,
  nama_varian: item.nama_varian ?? "",
  harga: Number(item.harga ?? 0),
  fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas : [],
  image_url: item.image_url ?? null,
  image_urls: Array.isArray(item.image_urls) && item.image_urls.length > 0 ? item.image_urls : item.image_url ? [item.image_url] : [],
  urutan: item.urutan ?? null,
});

const deleteKosImage = async (supabase: ReturnType<typeof createClient>, publicUrl: string) => {
  const filePath = extractStoragePath(publicUrl);
  if (!filePath) {
    return { error: null };
  }

  const { error } = await supabase.storage.from("gambarKos").remove([filePath]);
  return { error };
};

const mapKosItem = (item: any): KosItem => {
  const varians = Array.isArray(item.kos_varian) ? sortVarians(item.kos_varian.map(mapKosVarianItem)) : [];
  const hargaDisplay = getHargaDisplay(Number(item.harga ?? 0), varians);

  return {
    id: String(item.id),
    pemilik_id: item.pemilik_id ?? null,
    status_listing: item.status_listing ?? "aktif",
    nama_kos: item.nama_kos ?? "",
    kategori_kos: item.kategori_kos ?? "",
    harga: hargaDisplay.harga,
    harga_min: hargaDisplay.harga_min,
    harga_max: hargaDisplay.harga_max,
    jarak_kampus: item.jarak_kampus ?? "",
    alamat: item.alamat ?? "",
    kampus_terdekat: item.kampus_terdekat ?? "",
    kecamatan: item.kecamatan ?? "",
    fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas : [],
    varian_kamar: varians,
    image: item.image_url || "",
    kontak_pemilik: item.kontak_pemilik,
    created_at: item.created_at ?? null,
  };
};

const mapOwnerReportItem = (item: any): OwnerReportItem => ({
  id: String(item.id),
  kos_id: String(item.kos_id ?? item.kos?.id ?? ""),
  nama_kos: item.kos?.nama_kos ?? "",
  kategori_kos: item.kos?.kategori_kos ?? "",
  harga: Number(item.kos?.harga ?? 0),
  tanggal_jatuh_tempo: item.tanggal_jatuh_tempo ?? null,
  tanggal_pembayaran: item.tanggal_pembayaran ?? null,
  tipe_pembayaran: item.tipe_pembayaran ?? null,
  selang_hari: item.tanggal_jatuh_tempo ? Math.ceil((new Date(item.tanggal_jatuh_tempo).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null,
  nominal_pembayaran: typeof item.nominal_pembayaran === "number" ? item.nominal_pembayaran : item.nominal_pembayaran ? Number(item.nominal_pembayaran) : null,
  status_pembayaran: item.status_pembayaran ?? null,
  created_at: item.created_at ?? null,
});

const isKosVarianMissingError = (error: { message?: string } | null | undefined) => {
  const message = error?.message?.toLowerCase() ?? "";
  return message.includes("kos_varian") || message.includes("could not find a relationship");
};

export async function GetKos() {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos").select("*, kos_varian(*)").eq("status_listing", "aktif").order("created_at", { ascending: false });

  if (error) {
    if (isKosVarianMissingError(error)) {
      const fallback = await supabase.from("kos").select("*").eq("status_listing", "aktif").order("created_at", { ascending: false });

      if (fallback.error) {
        return { data: [], error: fallback.error };
      }

      return { data: (fallback.data ?? []).map(mapKosItem), error: null };
    }

    return { data: [], error };
  }

  return { data: (data ?? []).map(mapKosItem), error: null };
}

export async function GetOwnerKos() {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos").select("*, kos_varian(*)").order("created_at", { ascending: false });

  if (error) {
    if (isKosVarianMissingError(error)) {
      const fallback = await supabase.from("kos").select("*").order("created_at", { ascending: false });

      if (fallback.error) {
        return { data: [], error: fallback.error };
      }

      return { data: (fallback.data ?? []).map(mapKosItem), error: null };
    }

    return { data: [], error };
  }

  return { data: (data ?? []).map(mapKosItem), error: null };
}

export async function GetOwnerLaporan() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("pembayaran_kos")
    .select("id, kos_id, tanggal_jatuh_tempo, tanggal_pembayaran, tipe_pembayaran, nominal_pembayaran, status_pembayaran, created_at, kos:kos_id (id, nama_kos, kategori_kos, harga)")
    .order("tanggal_jatuh_tempo", { ascending: true, nullsFirst: false });

  if (error) {
    return { data: [], error };
  }

  return { data: (data ?? []).map(mapOwnerReportItem).filter((item) => item.kos_id), error: null };
}

export async function GetKosById(kosId: string, includeInactive = false) {
  const supabase = createClient();
  let query = supabase.from("kos").select("*, kos_varian(*)").eq("id", kosId);

  if (!includeInactive) {
    query = query.eq("status_listing", "aktif");
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    if (isKosVarianMissingError(error)) {
      let fallbackQuery = supabase.from("kos").select("*").eq("id", kosId);

      if (!includeInactive) {
        fallbackQuery = fallbackQuery.eq("status_listing", "aktif");
      }

      const fallback = await fallbackQuery.maybeSingle();

      if (fallback.error) {
        return { data: null, error: fallback.error };
      }

      return { data: fallback.data ? mapKosItem(fallback.data) : null, error: null };
    }

    return { data: null, error };
  }

  return { data: data ? mapKosItem(data) : null, error: null };
}

export async function GetKosVarians(kosId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos_varian").select("*").eq("kos_id", kosId).order("urutan", { ascending: true });

  if (error) {
    if (isKosVarianMissingError(error)) {
      return { data: [], error: null };
    }

    return { data: [], error };
  }

  return { data: (data ?? []).map(mapKosVarianItem), error: null };
}

export async function GetKosPembayaran(kosId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from("pembayaran_kos").select("*").eq("kos_id", kosId).order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (error) {
    return { data: null, error };
  }

  return { data: data ? mapKosPembayaranItem(data) : null, error: null };
}

export async function GetKosPhotos(kosId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos_foto").select("*").eq("kos_id", kosId).order("urutan", { ascending: true });

  if (error) {
    return { data: [], error };
  }

  return {
    data: (data ?? []).map((item: any) => ({
      id: String(item.id),
      kos_id: String(item.kos_id),
      image_url: item.image_url ?? "",
      tipe_foto: item.tipe_foto ?? null,
      urutan: item.urutan ?? null,
    })) as KosPhoto[],
    error: null,
  };
}

export async function TambahKos(kos: KosForm, imageFile: File | null, detailImages: File[] = []) {
  const supabase = createClient();
  const { normalizedVarians, kosPayload } = buildKosPayload(kos);

  if (!imageFile) {
    return { error: { message: "Gambar wajib diupload" } };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { error: { message: "Sesi login tidak ditemukan. Silakan masuk ulang." } };
  }

  const { publicUrl: coverUrl, error: coverError } = await uploadKosImage(supabase, imageFile, `${userData.user.id}-cover`);
  if (coverError || !coverUrl) {
    return { error: coverError || { message: "Upload gambar cover gagal." } };
  }

  const { data: insertedKos, error } = await supabase.from("kos").insert({
    ...kosPayload,
    image_url: coverUrl,
  }).select("id").single();

  if (error) {
    return { error: { ...error, message: `Simpan data kos gagal: ${error.message}` } };
  }

  const { error: varianError } = await syncKosVarians(supabase, insertedKos.id, normalizedVarians);
  if (varianError) {
    return { error: varianError };
  }

  const pembayaranPayload = buildPembayaranPayload(kos);
  const { error: pembayaranError } = await supabase.from("pembayaran_kos").insert({
    kos_id: insertedKos.id,
    ...pembayaranPayload,
    status_pembayaran: "Sudah",
    tanggal_pembayaran: formatDateOnly(new Date()),
  });

  if (pembayaranError) {
    return { error: { ...pembayaranError, message: `Simpan data pembayaran gagal: ${pembayaranError.message}` } };
  }

  if (detailImages.length > 0) {
    const detailRows = [];

    for (let index = 0; index < detailImages.length; index += 1) {
      const detailImage = detailImages[index];
      const { publicUrl, error: detailError } = await uploadKosImage(supabase, detailImage, `${insertedKos.id}-detail-${index + 1}`);

      if (detailError || !publicUrl) {
        return { error: detailError || { message: "Upload gambar detail gagal." } };
      }

      detailRows.push({
        kos_id: insertedKos.id,
        image_url: publicUrl,
        tipe_foto: "detail",
        urutan: index + 1,
      });
    }

    const { error: detailInsertError } = await supabase.from("kos_foto").insert(detailRows);
    if (detailInsertError) {
      return { error: { ...detailInsertError, message: `Simpan foto detail gagal: ${detailInsertError.message}` } };
    }
  }

  return { error: null };
}

export async function UpdateKos(kosId: string, kos: KosForm, options: UpdateKosOptions) {
  const supabase = createClient();
  const { normalizedVarians, kosPayload } = buildKosPayload(kos);
  const { data: currentKos, error: currentKosError } = await supabase.from("kos").select("*").eq("id", kosId).maybeSingle();

  if (currentKosError || !currentKos) {
    return { error: currentKosError || { message: "Data kos tidak ditemukan." } };
  }

  let nextCoverUrl = currentKos.image_url ?? null;

  if (options.coverAction === "remove" && currentKos.image_url) {
    const { error: deleteCoverError } = await deleteKosImage(supabase, currentKos.image_url);
    if (deleteCoverError) {
      return { error: { ...deleteCoverError, message: `Hapus cover lama gagal: ${deleteCoverError.message}` } };
    }
    nextCoverUrl = null;
  }

  if (options.coverAction === "replace" && options.coverFile) {
    if (currentKos.image_url) {
      const { error: deleteCoverError } = await deleteKosImage(supabase, currentKos.image_url);
      if (deleteCoverError) {
        return { error: { ...deleteCoverError, message: `Hapus cover lama gagal: ${deleteCoverError.message}` } };
      }
    }

    const { publicUrl, error: coverError } = await uploadKosImage(supabase, options.coverFile, `${kosId}-cover`);
    if (coverError || !publicUrl) {
      return { error: coverError || { message: "Upload cover baru gagal." } };
    }
    nextCoverUrl = publicUrl;
  }

  const { error: updateError } = await supabase.from("kos").update({
    ...kosPayload,
    image_url: nextCoverUrl,
  }).eq("id", kosId);

  if (updateError) {
    return { error: { ...updateError, message: `Update data kos gagal: ${updateError.message}` } };
  }

  const { error: varianError } = await syncKosVarians(supabase, kosId, normalizedVarians);
  if (varianError) {
    return { error: varianError };
  }

  const pembayaranPayload = buildPembayaranPayload(kos);
  const { data: existingPembayaran, error: pembayaranLookupError } = await supabase.from("pembayaran_kos").select("id, status_pembayaran, tanggal_pembayaran").eq("kos_id", kosId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (pembayaranLookupError) {
    return { error: { ...pembayaranLookupError, message: `Ambil data pembayaran gagal: ${pembayaranLookupError.message}` } };
  }

  if (existingPembayaran) {
    const { error: pembayaranUpdateError } = await supabase.from("pembayaran_kos").update({
      ...pembayaranPayload,
      status_pembayaran: existingPembayaran.status_pembayaran ?? "Belum",
      tanggal_pembayaran: existingPembayaran.tanggal_pembayaran ?? null,
    }).eq("id", existingPembayaran.id);

    if (pembayaranUpdateError) {
      return { error: { ...pembayaranUpdateError, message: `Update data pembayaran gagal: ${pembayaranUpdateError.message}` } };
    }
  } else {
    const { error: pembayaranInsertError } = await supabase.from("pembayaran_kos").insert({
      kos_id: kosId,
      ...pembayaranPayload,
    });

    if (pembayaranInsertError) {
      return { error: { ...pembayaranInsertError, message: `Simpan data pembayaran gagal: ${pembayaranInsertError.message}` } };
    }
  }

  if (options.deletedPhotoIds && options.deletedPhotoIds.length > 0) {
    const { data: deletedPhotos, error: photoLookupError } = await supabase.from("kos_foto").select("id, image_url").in("id", options.deletedPhotoIds);
    if (photoLookupError) {
      return { error: { ...photoLookupError, message: `Ambil foto yang akan dihapus gagal: ${photoLookupError.message}` } };
    }

    for (const photo of deletedPhotos ?? []) {
      if (photo.image_url) {
        const { error: deletePhotoImageError } = await deleteKosImage(supabase, photo.image_url);
        if (deletePhotoImageError) {
          return { error: { ...deletePhotoImageError, message: `Hapus file foto detail gagal: ${deletePhotoImageError.message}` } };
        }
      }
    }

    const { error: deletePhotoRowError } = await supabase.from("kos_foto").delete().in("id", options.deletedPhotoIds);
    if (deletePhotoRowError) {
      return { error: { ...deletePhotoRowError, message: `Hapus data foto detail gagal: ${deletePhotoRowError.message}` } };
    }
  }

  const newDetailImages = options.newDetailImages ?? [];
  if (newDetailImages.length > 0) {
    const { data: latestPhotos, error: latestPhotoError } = await supabase.from("kos_foto").select("urutan").eq("kos_id", kosId).order("urutan", { ascending: false }).limit(1);
    if (latestPhotoError) {
      return { error: { ...latestPhotoError, message: `Ambil urutan foto detail gagal: ${latestPhotoError.message}` } };
    }

    let startOrder = (latestPhotos?.[0]?.urutan ?? 0) + 1;
    const detailRows = [];

    for (let index = 0; index < newDetailImages.length; index += 1) {
      const detailImage = newDetailImages[index];
      const { publicUrl, error: detailError } = await uploadKosImage(supabase, detailImage, `${kosId}-detail-${startOrder + index}`);

      if (detailError || !publicUrl) {
        return { error: detailError || { message: "Upload foto detail baru gagal." } };
      }

      detailRows.push({
        kos_id: kosId,
        image_url: publicUrl,
        tipe_foto: "detail",
        urutan: startOrder + index,
      });
    }

    const { error: insertDetailError } = await supabase.from("kos_foto").insert(detailRows);
    if (insertDetailError) {
      return { error: { ...insertDetailError, message: `Simpan foto detail baru gagal: ${insertDetailError.message}` } };
    }
  }

  return { error: null };
}

export async function TandaiPembayaranSudahBayar(pembayaranId: string) {
  const supabase = createClient();
  const { data: currentPembayaran, error: currentPembayaranError } = await supabase.from("pembayaran_kos").select("id, tipe_pembayaran").eq("id", pembayaranId).maybeSingle();

  if (currentPembayaranError || !currentPembayaran) {
    return { error: currentPembayaranError || { message: "Data pembayaran tidak ditemukan." } };
  }

  const paidDate = new Date();
  const nextDueDate = getNextDueDate(currentPembayaran.tipe_pembayaran ?? "Bulanan", paidDate);
  const { error } = await supabase.from("pembayaran_kos").update({
    tanggal_pembayaran: formatDateOnly(paidDate),
    tanggal_jatuh_tempo: nextDueDate ? formatDateOnly(nextDueDate) : null,
    status_pembayaran: "Sudah",
  }).eq("id", pembayaranId);

  if (error) {
    return { error: { ...error, message: `Update status pembayaran gagal: ${error.message}` } };
  }

  return { error: null };
}

export async function DeleteKos(kosId: string) {
  const supabase = createClient();
  const { data: kosData, error: kosError } = await supabase.from("kos").select("id").eq("id", kosId).maybeSingle();

  if (kosError) {
    return { error: { ...kosError, message: `Ambil data kos gagal: ${kosError.message}` } };
  }

  if (!kosData) {
    return { error: { message: "Data kos tidak ditemukan." } };
  }

  const { error: deleteKosError } = await supabase.from("kos").update({ status_listing: "nonaktif" }).eq("id", kosId);
  if (deleteKosError) {
    return { error: { ...deleteKosError, message: `Nonaktifkan kos gagal: ${deleteKosError.message}` } };
  }

  return { error: null };
}

export async function RestoreKos(kosId: string) {
  const supabase = createClient();
  const { error } = await supabase.from("kos").update({ status_listing: "aktif" }).eq("id", kosId);

  if (error) {
    return { error: { ...error, message: `Pulihkan kos gagal: ${error.message}` } };
  }

  return { error: null };
}

export async function GetSaveKosStatus(kosId: string) {
  const supabase = createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    return { isSaved: false, requiresLogin: true, error: userError };
  }

  if (!userData.user) {
    return { isSaved: false, requiresLogin: true, error: null };
  }

  const { data, error } = await supabase.from("savekos").select("id").eq("user_id", userData.user.id).eq("kos_id", kosId).maybeSingle();
  if (error) {
    return { isSaved: false, requiresLogin: false, error };
  }

  return { isSaved: Boolean(data), requiresLogin: false, error: null };
}

export async function ToggleSaveKos(kosId: string) {
  const supabase = createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    return { isSaved: false, requiresLogin: true, error: userError };
  }

  if (!userData.user) {
    return { isSaved: false, requiresLogin: true, error: null };
  }

  const { data: existingSave, error: existingError } = await supabase.from("savekos").select("id").eq("user_id", userData.user.id).eq("kos_id", kosId).maybeSingle();
  if (existingError) {
    return { isSaved: false, requiresLogin: false, error: existingError };
  }

  if (existingSave) {
    const { error: deleteError } = await supabase.from("savekos").delete().eq("id", existingSave.id);
    if (deleteError) {
      return { isSaved: true, requiresLogin: false, error: deleteError };
    }
    return { isSaved: false, requiresLogin: false, error: null };
  }

  const { error: insertError } = await supabase.from("savekos").insert({
    user_id: userData.user.id,
    kos_id: kosId,
  });

  if (insertError) {
    return { isSaved: false, requiresLogin: false, error: insertError };
  }

  return { isSaved: true, requiresLogin: false, error: null };
}

export async function GetSavedKos() {
  const supabase = createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    return { data: [], requiresLogin: true, error: userError };
  }

  if (!userData.user) {
    return { data: [], requiresLogin: true, error: null };
  }

  const { data, error } = await supabase.from("savekos").select("id, created_at, kos:kos_id (*)").eq("user_id", userData.user.id).order("created_at", { ascending: false });

  if (error) {
    return { data: [], requiresLogin: false, error };
  }

  return {
    data: (data ?? [])
      .filter((item: any) => item.kos)
      .map((item: any) => ({
        ...mapKosItem(item.kos),
        save_id: String(item.id),
        saved_at: item.created_at ?? null,
      })) as SavedKosCardItem[],
    requiresLogin: false,
    error: null,
  };
}
