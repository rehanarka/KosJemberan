import type { MetadataRoute } from "next";
import { buildAbsoluteUrl, getBaseUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/listKos", "/Kos/Detail/"],
        disallow: ["/Auth/", "/Owner/", "/Profil", "/KosTersimpan"],
      },
    ],
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
    host: baseUrl.toString(),
  };
}
