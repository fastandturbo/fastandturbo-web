import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "**.agent.cvm.dev",
    "p-3860-pod-7uabl4lhinfqjjpbely5zkt5xi-e704ba1fbe61a55beaf8-us7.agent.cvm.dev",
  ],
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
