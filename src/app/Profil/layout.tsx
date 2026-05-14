import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Profil | ${SITE_NAME}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfilLayout({ children }: { children: React.ReactNode }) {
  return children;
}
