import type { MetadataRoute } from "next";
import { cookies } from "next/headers";
import { buildAbsoluteUrl } from "@/lib/seo";
import { createClient } from "@/utils/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl("/listKos"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: buildAbsoluteUrl("/kos-putra-jember"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: buildAbsoluteUrl("/kos-putri-jember"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: buildAbsoluteUrl("/kos-dekat-unej"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: buildAbsoluteUrl("/kos-dekat-polije"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const { data, error } = await supabase.from("kos").select("id, created_at").eq("status_listing", "aktif").order("created_at", { ascending: false });

    if (error || !data) {
      return staticRoutes;
    }

    const kosRoutes: MetadataRoute.Sitemap = data.map((item) => ({
      url: buildAbsoluteUrl(`/Kos/Detail/${item.id}`),
      lastModified: item.created_at ? new Date(item.created_at) : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...kosRoutes];
  } catch {
    return staticRoutes;
  }
}
