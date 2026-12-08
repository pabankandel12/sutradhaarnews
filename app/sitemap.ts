import type { MetadataRoute } from "next";
import { ApiArticle, ApiCategory, publicApi } from "@/lib/api";
import type { Gallery } from "@/lib/galleries";

export const dynamic = "force-dynamic";

const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://sutradhaarnews.vercel.app").replace(/\/+$/, "");
const date = (value?: string | null) => value && Number.isFinite(Date.parse(value)) ? new Date(value) : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, galleries] = await Promise.all([
    publicApi<(Pick<ApiArticle, "slug" | "publishedAt" | "createdAt"> & { updatedAt?: string })[]>("/articles/public/sitemap"),
    publicApi<ApiCategory[]>("/categories"),
    publicApi<Pick<Gallery, "slug" | "publishedAt">[]>("/galleries"),
  ]);
  return [
    { url: site },
    { url: `${site}/gallery` },
    ...categories.map(({ slug }) => ({ url: `${site}/category/${encodeURIComponent(slug)}` })),
    ...articles.map((article) => ({
      url: `${site}/news/${encodeURIComponent(article.slug)}`,
      lastModified: date(article.updatedAt || article.publishedAt || article.createdAt),
    })),
    ...galleries.map((gallery) => ({
      url: `${site}/gallery/${encodeURIComponent(gallery.slug)}`,
      lastModified: date(gallery.publishedAt),
    })),
  ];
}
