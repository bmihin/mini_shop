import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages depend on the session cookie, so they render per request.
  cacheComponents: false,
  output: "standalone",
};

export default nextConfig;
