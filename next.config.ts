import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Dev-only. Next blocks /_next CSS and JS unless the browser host is listed.
  // The public address and every IPv4 host are allowed; production still serves
  // those files from the same host the browser used to open the page.
  allowedDevOrigins: ["185.165.119.9", "10.10.34.35", "*.*.*.*"],
  turbopack: {
    root: path.join(import.meta.dirname),
  },
};

export default nextConfig;
