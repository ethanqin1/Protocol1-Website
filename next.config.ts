import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Assessment videos are uploaded through a Server Action.
      bodySizeLimit: "250mb",
    },
  },
};

export default nextConfig;
