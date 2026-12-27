import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Butiken är en egen app i samma repo som Gummigubben.
  turbopack: { root: __dirname },
};

export default nextConfig;
