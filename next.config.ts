import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/cv-creator",
        destination: "/cv-generator",
        permanent: false,
      },
      {
        source: "/cv",
        destination: "/cv-generator",
        permanent: false,
      },
      {
        source: "/generator",
        destination: "/cv-generator",
        permanent: false,
      },
      {
        source: "/dashboard",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
