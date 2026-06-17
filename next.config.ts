import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb", // Aumenta o limite máximo de envio para 15 Megabytes
    },
  },
};

export default nextConfig;
