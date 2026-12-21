import type { NextConfig } from "next";

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const apiProxyOrigin =
  configuredApiUrl ||
  (process.env.NODE_ENV === "production" ? "https://krishihaat-server.vercel.app" : "http://localhost:5000");

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiProxyOrigin}/api/:path*` }];
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
