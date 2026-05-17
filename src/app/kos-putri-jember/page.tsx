import type { Metadata } from "next";
import ListKosPageClient from "../listKos/ListKosPageClient";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Kos Putri di Jember | ${SITE_NAME}`,
  description: "Lihat pilihan kos putri di Jember dengan detail harga, fasilitas, dan area yang lebih sesuai dengan kebutuhanmu.",
  alternates: {
    canonical: "/kos-putri-jember",
  },
  openGraph: {
    title: `Kos Putri di Jember | ${SITE_NAME}`,
    description: "Cari kos putri di Jember dengan harga dan fasilitas yang lebih nyaman dibandingkan di KosJemberan.",
    url: "/kos-putri-jember",
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function Page() {
  return (
    <ListKosPageClient
      initialSelectedTypes={["Putri"]}
      pageTitle="Kos Putri di Jember"
      pageDescription="Pilihan kos putri di Jember dengan informasi harga, lokasi, dan fasilitas yang lebih mudah dibandingkan."
    />
  );
}
