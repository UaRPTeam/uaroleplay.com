import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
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
