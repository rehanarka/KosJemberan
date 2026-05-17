import type { Metadata } from "next";
import ListKosPageClient from "../listKos/ListKosPageClient";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Kos Dekat Polije | ${SITE_NAME}`,
  description: "Lihat pilihan kos dekat Politeknik Negeri Jember dengan detail harga, lokasi, dan fasilitas yang lebih mudah dicocokkan.",
  alternates: {
    canonical: "/kos-dekat-polije",
  },
  openGraph: {
    title: `Kos Dekat Polije | ${SITE_NAME}`,
    description: "Cari kos dekat Polije dengan pilihan harga dan fasilitas yang lebih nyaman dibandingkan di KosJemberan.",
    url: "/kos-dekat-polije",
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function Page() {
  return (
    <ListKosPageClient
      initialSearchValue="Politeknik Negeri Jember"
      pageTitle="Kos Dekat Polije"
      pageDescription="Pilihan kos dekat Politeknik Negeri Jember dengan akses yang lebih dekat, harga yang jelas, dan fasilitas yang mudah dibandingkan."
    />
  );
}
