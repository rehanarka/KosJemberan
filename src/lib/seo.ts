export const SITE_NAME = "KosJemberan";
export const SITE_DESCRIPTION = "KosJemberan adalah platform pencarian kos di Jember untuk membantu pengguna menemukan kos berdasarkan lokasi, harga, fasilitas, dan detail hunian dengan lebih cepat.";
export const SITE_KEYWORDS = [
  "kos jember",
  "cari kos jember",
  "kos dekat unej",
  "kos dekat universitas jember",
  "kos dekat polije",
  "kos putra jember",
  "kos putri jember",
  "kos campur jember",
  "info kos jember",
  "sewa kos jember",
  "kos murah jember",
  "kos sumbersari jember",
];

function normalizeBaseUrl(url: string | URL) {
  const nextUrl = new URL(url);

  if (nextUrl.hostname === "kosjemberan.com") {
    nextUrl.hostname = "www.kosjemberan.com";
  }

  nextUrl.pathname = "/";
  nextUrl.search = "";
  nextUrl.hash = "";

  return nextUrl;
}

export function getBaseUrl() {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicitUrl) {
    return normalizeBaseUrl(explicitUrl);
  }

  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (productionDomain) {
    return normalizeBaseUrl(productionDomain.startsWith("http") ? productionDomain : `https://${productionDomain}`);
  }

  return normalizeBaseUrl("http://localhost:3000");
}

export function buildAbsoluteUrl(path = "/") {
  return new URL(path, getBaseUrl()).toString();
}

export function buildTitle(pageTitle?: string) {
  if (!pageTitle) {
    return `${SITE_NAME} | Cari Kos di Jember`;
  }

  return `${pageTitle} | ${SITE_NAME}`;
}
