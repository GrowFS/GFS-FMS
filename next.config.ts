import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Auth-heavy SaaS: avoid static prerender of cookie-backed routes */
  cacheComponents: false,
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
