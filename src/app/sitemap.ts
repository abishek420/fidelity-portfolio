import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { cases } from "@/content/cases";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency: "monthly", priority });
  return [page("", 1), page("/work", 0.9), page("/about", 0.8), page("/creative", 0.7), page("/contact", 0.6), ...cases.map((c) => page(`/work/${c.slug}`, 0.8))];
}
