import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Search engines may index the portfolio; old prototypes and raw embeds stay out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/v1", "/reel", "/universal-asset/demo", "/projects/QIIB%20homepage%20case%20study/", "/projects/viewquest-fnl/viewquest-fnl-live.html"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
