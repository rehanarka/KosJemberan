import type { Metadata } from "next";
import ListKosPageClient from "../listKos/ListKosPageClient";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Kos Dekat Unej | ${SITE_NAME}`,
  description: "Temukan pilihan kos dekat Universitas Jember dengan lokasi, harga, dan fasilitas yang lebih pas untuk mahasiswa dan pekerja sekitar kampus.",
  alternates: {
    canonical: "/kos-dekat-unej",
  },
  openGraph: {
    title: `Kos Dekat Unej | ${SITE_NAME}`,
    description: "Cari kos dekat Universitas Jember lengkap dengan harga dan fasilitas yang lebih terarah di KosJemberan.",
    url: "/kos-dekat-unej",
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function Page() {
  return (
    <ListKosPageClient
      initialSearchValue="Universitas Jember"
      pageTitle="Kos Dekat Unej"
      pageDescription="Pilihan kos dekat Universitas Jember dengan akses yang lebih dekat, harga yang jelas, dan fasilitas yang mudah dibandingkan."
    />
  );
}
