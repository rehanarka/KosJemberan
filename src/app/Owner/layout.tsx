import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    default: `Dashboard Owner | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
