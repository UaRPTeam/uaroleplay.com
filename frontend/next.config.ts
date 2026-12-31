import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  outputFileTracingIncludes: {
    // Sharp loads libvips from a separate platform package at runtime.
    "/admin/posts/*": ["./node_modules/@img/sharp-*/**/*"],
    "/admin/catalog/*": ["./node_modules/@img/sharp-*/**/*"],
  },
  images: {
    remotePatterns: ["blog", "catalog"].map((section) => ({
      protocol: "https" as const,
      hostname: "res.cloudinary.com",
      pathname: `/*/image/upload/*/uarp/${section}/covers/**`,
      search: "",
    })),
  },
};

export default nextConfig;
