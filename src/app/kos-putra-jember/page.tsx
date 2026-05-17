import type { Metadata } from "next";
import ListKosPageClient from "../listKos/ListKosPageClient";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Kos Putra di Jember | ${SITE_NAME}`,
  description: "Temukan pilihan kos putra di Jember dengan harga, fasilitas penting, dan lokasi yang lebih nyaman untuk aktivitas harianmu.",
  alternates: {
    canonical: "/kos-putra-jember",
  },
  openGraph: {
    title: `Kos Putra di Jember | ${SITE_NAME}`,
    description: "Cari kos putra di Jember dengan harga dan fasilitas yang lebih terarah di KosJemberan.",
    url: "/kos-putra-jember",
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function Page() {
  return (
    <ListKosPageClient
      initialSelectedTypes={["Putra"]}
      pageTitle="Kos Putra di Jember"
      pageDescription="Pilihan kos putra di Jember dengan informasi harga, lokasi, dan fasilitas yang lebih mudah dibandingkan."
    />
  );
}
