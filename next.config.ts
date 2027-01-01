import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  // the Universal Asset interactive prototype is a standalone HTML file
  async rewrites() { return [{ source: "/universal-asset/demo", destination: "/universal-asset/demo/index.html" }]; },
};

export default nextConfig;
