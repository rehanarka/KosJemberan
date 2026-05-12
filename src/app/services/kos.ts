import { createClient } from "@/utils/supabase/client";

export type KosItem = {
  id: string;
  pemilik_id?: string | null;
  nama_kos: string;
  kategori_kos: string;
  harga: number;
  jarak_kampus: string;
  alamat: string;
  kampus_terdekat: string;
  kecamatan: string;
  fasilitas: string[];
  image: string;
  kontak_pemilik: string;
  created_at?: string | null;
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

const deleteKosImage = async (supabase: ReturnType<typeof createClient>, publicUrl: string) => {
  const filePath = extractStoragePath(publicUrl);
  if (!filePath) {
    return { error: null };
  }

  const { error } = await supabase.storage.from("gambarKos").remove([filePath]);
  return { error };
};

const mapKosItem = (item: any): KosItem => ({
  id: String(item.id),
  pemilik_id: item.pemilik_id ?? null,
  nama_kos: item.nama_kos ?? "",
  kategori_kos: item.kategori_kos ?? "",
  harga: Number(item.harga ?? 0),
  jarak_kampus: item.jarak_kampus ?? "",
  alamat: item.alamat ?? "",
  kampus_terdekat: item.kampus_terdekat ?? "",
  kecamatan: item.kecamatan ?? "",
  fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas : [],
  image: item.image_url || "",
  kontak_pemilik: item.kontak_pemilik,
  created_at: item.created_at ?? null,
});

export async function GetKos() {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos").select("*").order("created_at", { ascending: false });

  if (error) {
    return { data: [], error };
  }

  return { data: (data ?? []).map(mapKosItem), error: null };
}

export async function GetOwnerKos() {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos").select("*").order("created_at", { ascending: false });

  if (error) {
    return { data: [], error };
  }

  return { data: (data ?? []).map(mapKosItem), error: null };
}

export async function GetKosById(kosId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from("kos").select("*").eq("id", kosId).maybeSingle();

  if (error) {
    return { data: null, error };
  }

  return { data: data ? mapKosItem(data) : null, error: null };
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
    nama_kos: kos.nama_kos,
    kategori_kos: kos.kategori_kos,
    harga: kos.harga,
    jarak_kampus: kos.jarak_kampus,
    alamat: kos.alamat,
    kampus_terdekat: kos.kampus_terdekat,
    kecamatan: kos.kecamatan,
    fasilitas: kos.fasilitas,
    kontak_pemilik: `https://wa.me/${kos.kontak_pemilik}`,
    image_url: coverUrl,
  }).select("id").single();

  if (error) {
    return { error: { ...error, message: `Simpan data kos gagal: ${error.message}` } };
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
    nama_kos: kos.nama_kos,
    kategori_kos: kos.kategori_kos,
    harga: kos.harga,
    jarak_kampus: kos.jarak_kampus,
    alamat: kos.alamat,
    kampus_terdekat: kos.kampus_terdekat,
    kecamatan: kos.kecamatan,
    fasilitas: kos.fasilitas,
    kontak_pemilik: `https://wa.me/${kos.kontak_pemilik}`,
    image_url: nextCoverUrl,
  }).eq("id", kosId);

  if (updateError) {
    return { error: { ...updateError, message: `Update data kos gagal: ${updateError.message}` } };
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

export async function DeleteKos(kosId: string) {
  const supabase = createClient();
  const [{ data: kosData, error: kosError }, { data: photoData, error: photoError }] = await Promise.all([
    supabase.from("kos").select("image_url").eq("id", kosId).maybeSingle(),
    supabase.from("kos_foto").select("id, image_url").eq("kos_id", kosId),
  ]);

  if (kosError) {
    return { error: { ...kosError, message: `Ambil data kos gagal: ${kosError.message}` } };
  }

  if (photoError) {
    return { error: { ...photoError, message: `Ambil foto detail kos gagal: ${photoError.message}` } };
  }

  for (const photo of photoData ?? []) {
    if (photo.image_url) {
      const { error: deletePhotoError } = await deleteKosImage(supabase, photo.image_url);
      if (deletePhotoError) {
        return { error: { ...deletePhotoError, message: `Hapus file foto detail gagal: ${deletePhotoError.message}` } };
      }
    }
  }

  if (kosData?.image_url) {
    const { error: deleteCoverError } = await deleteKosImage(supabase, kosData.image_url);
    if (deleteCoverError) {
      return { error: { ...deleteCoverError, message: `Hapus file cover gagal: ${deleteCoverError.message}` } };
    }
  }

  const { error: deletePhotoRowsError } = await supabase.from("kos_foto").delete().eq("kos_id", kosId);
  if (deletePhotoRowsError) {
    return { error: { ...deletePhotoRowsError, message: `Hapus baris foto detail gagal: ${deletePhotoRowsError.message}` } };
  }

  const { error: deleteKosError } = await supabase.from("kos").delete().eq("id", kosId);
  if (deleteKosError) {
    return { error: { ...deleteKosError, message: `Hapus data kos gagal: ${deleteKosError.message}` } };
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
