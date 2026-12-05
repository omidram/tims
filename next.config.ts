import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Allow opening the local/dev server from the LAN IP (not a substitute for production).
  allowedDevOrigins: ["10.10.34.35"],
  turbopack: {
    root: path.join(import.meta.dirname),
  },
};

export default nextConfig;
