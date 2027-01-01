import type { NextConfig } from "next";

const pages = ["1", "true"].includes(process.env.GITHUB_PAGES || "");
const basePath = pages ? process.env.NEXT_PUBLIC_BASE_PATH || "/fidelity-portfolio" : "";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  ...(pages
    ? {
        output: "export" as const,
        basePath,
        env: {
          NEXT_PUBLIC_BASE_PATH: basePath,
          NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "https://abishek420.github.io/fidelity-portfolio",
        },
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        // Local/Node hosting retains the original demo rewrite.
        async rewrites() {
          return [{ source: "/universal-asset/demo", destination: "/universal-asset/demo/index.html" }];
        },
      }),
};

export default nextConfig;
