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
