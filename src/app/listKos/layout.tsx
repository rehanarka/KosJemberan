import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Daftar Kos di Jember | ${SITE_NAME}`,
  description: "Lihat daftar kos di Jember berdasarkan harga, tipe kos, fasilitas, dan area yang paling sesuai dengan kebutuhanmu.",
  keywords: [...SITE_KEYWORDS, "daftar kos jember", "filter kos jember", "list kos jember"],
  alternates: {
    canonical: "/listKos",
  },
  openGraph: {
    title: `Daftar Kos di Jember | ${SITE_NAME}`,
    description: "Cari dan bandingkan kos di Jember berdasarkan harga, tipe kamar, fasilitas, dan lokasi.",
    url: "/listKos",
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Daftar Kos di Jember | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
  },
};

export default function ListKosLayout({ children }: { children: React.ReactNode }) {
  return children;
}
