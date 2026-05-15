import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { buildTitle, SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data } = await supabase.from("kos").select("nama_kos, alamat, kecamatan, kategori_kos, image_url").eq("id", id).eq("status_listing", "aktif").maybeSingle();

  if (!data) {
    return {
      title: buildTitle("Detail Kos"),
      description: SITE_DESCRIPTION,
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const description = `${data.nama_kos} adalah kos ${String(data.kategori_kos ?? "").toLowerCase()} di ${data.kecamatan ?? "Jember"}. Lihat lokasi, fasilitas, dan detail kos di ${SITE_NAME}.`;

  return {
    title: buildTitle(data.nama_kos),
    description,
    keywords: [...SITE_KEYWORDS, data.nama_kos, data.kecamatan ?? "", data.alamat ?? ""].filter(Boolean),
    alternates: {
      canonical: `/Kos/Detail/${id}`,
    },
    openGraph: {
      title: buildTitle(data.nama_kos),
      description,
      url: `/Kos/Detail/${id}`,
      siteName: SITE_NAME,
      type: "article",
      images: data.image_url ? [{ url: data.image_url, alt: data.nama_kos }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: buildTitle(data.nama_kos),
      description,
      images: data.image_url ? [data.image_url] : undefined,
    },
  };
}

export default function KosDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
