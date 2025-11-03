import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "images-assets.nasa.gov",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "apod.nasa.gov",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
