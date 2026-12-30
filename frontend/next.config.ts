import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  outputFileTracingIncludes: {
    // Sharp loads libvips from a separate platform package at runtime.
    "/admin/posts/*": ["./node_modules/@img/sharp-*/**/*"],
  },
  images: {
    remotePatterns: [{
      protocol: "https",
      hostname: "res.cloudinary.com",
      pathname: "/*/image/upload/*/uarp/blog/covers/**",
      search: "",
    }],
  },
};

export default nextConfig;
