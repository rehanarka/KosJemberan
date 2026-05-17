import type { Metadata } from "next";
import ListKosPageClient from "./ListKosPageClient";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME } from "@/lib/seo";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function pickValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function pickList(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean);
  }

  return (value ?? "").split(",").map((item) => item.trim()).filter(Boolean);
}

function buildListKosSeo(searchValue: string, selectedTypes: string[]) {
  const normalizedSearch = searchValue.trim();
  const normalizedTypes = selectedTypes.filter(Boolean);

  if (normalizedTypes.length > 0 && normalizedSearch) {
    const title = `Kos ${normalizedTypes.join(" & ")} Dekat ${normalizedSearch} | ${SITE_NAME}`;
    const description = `Temukan kos ${normalizedTypes.join(", ").toLowerCase()} dekat ${normalizedSearch} di Jember dengan pilihan harga, fasilitas, dan lokasi yang lebih sesuai di ${SITE_NAME}.`;
    return { title, description };
  }

  if (normalizedTypes.length > 0) {
    const title = `Kos ${normalizedTypes.join(" & ")} di Jember | ${SITE_NAME}`;
    const description = `Cari kos ${normalizedTypes.join(", ").toLowerCase()} di Jember dengan pilihan area, harga, dan fasilitas yang lebih terarah di ${SITE_NAME}.`;
    return { title, description };
  }

  if (normalizedSearch) {
    const title = `Kos Dekat ${normalizedSearch} | ${SITE_NAME}`;
    const description = `Lihat pilihan kos dekat ${normalizedSearch} di Jember, lengkap dengan harga, fasilitas, dan detail hunian di ${SITE_NAME}.`;
    return { title, description };
  }

  return {
    title: `Daftar Kos di Jember | ${SITE_NAME}`,
    description: "Lihat daftar kos di Jember berdasarkan harga, tipe kos, fasilitas, dan area yang paling sesuai dengan kebutuhanmu.",
  };
}

export async function generateMetadata(props: { searchParams: SearchParams }): Promise<Metadata> {
  const searchParams = await props.searchParams;
  const searchValue = pickValue(searchParams.search);
  const selectedTypes = pickList(searchParams.kategori);
  const { title, description } = buildListKosSeo(searchValue, selectedTypes);
  const query = new URLSearchParams();

  if (searchValue) {
    query.set("search", searchValue);
  }

  if (selectedTypes.length > 0) {
    query.set("kategori", selectedTypes.join(","));
  }

  const canonical = query.toString() ? `/listKos?${query.toString()}` : "/listKos";

  return {
    title,
    description,
    keywords: [...SITE_KEYWORDS, "daftar kos jember", "filter kos jember", "list kos jember", searchValue, ...selectedTypes].filter(Boolean),
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description || SITE_DESCRIPTION,
    },
  };
}

export default async function Page(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const searchValue = pickValue(searchParams.search);
  const selectedTypes = pickList(searchParams.kategori);
  const selectedFacilities = pickList(searchParams.fasilitas);
  const { title, description } = buildListKosSeo(searchValue, selectedTypes);

  return (
    <ListKosPageClient
      initialSearchValue={searchValue}
      initialSelectedTypes={selectedTypes}
      initialSelectedFacilities={selectedFacilities}
      pageTitle={title.replace(` | ${SITE_NAME}`, "")}
      pageDescription={description}
    />
  );
}
