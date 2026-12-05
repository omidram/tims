import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Dev-only. Next blocks /_next CSS and JS unless the browser host is listed.
  // `*.*.*.*` matches every IPv4 address, including 10.10.34.35.
  allowedDevOrigins: ["10.10.34.35", "*.*.*.*"],
  turbopack: {
    root: path.join(import.meta.dirname),
  },
};

export default nextConfig;
