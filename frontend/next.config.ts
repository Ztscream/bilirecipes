import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Disable Turbopack for build due to Chinese character path issue */
  /* This project uses webpack for production builds */
};

export default nextConfig;
