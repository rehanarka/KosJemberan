import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Kos Tersimpan | ${SITE_NAME}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function KosTersimpanLayout({ children }: { children: React.ReactNode }) {
  return children;
}
