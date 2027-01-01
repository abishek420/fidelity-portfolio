import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/base-path";
import { site } from "@/content/site";

// Search engines may index the portfolio; old prototypes and raw embeds stay out.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: withBasePath("/"), disallow: ["/v1", "/reel", "/universal-asset/demo", "/projects/QIIB%20homepage%20case%20study/", "/projects/viewquest-fnl/viewquest-fnl-live.html"].map(withBasePath) }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
