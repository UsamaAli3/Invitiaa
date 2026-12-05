import type { NextConfig } from "next";

// VS Code port forwarding (dev tunnels), e.g. https://abc123-3000.inc1.devtunnels.ms
const TUNNEL_HOSTS = ["**.devtunnels.ms"];
const isDev = process.env.NODE_ENV !== "production";
// The dev tunnel rewrites the Origin header to http://localhost:3000 while forwarding the
// tunnel host in x-forwarded-host, so Server Actions must also trust that origin in development.
const ACTION_ORIGINS = isDev ? [...TUNNEL_HOSTS, "localhost:3000"] : TUNNEL_HOSTS;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Let the dev server serve its assets/HMR to the tunnel (development only)
  allowedDevOrigins: TUNNEL_HOSTS,
  experimental: {
    // Tailwind output is small and guests mostly arrive once from a shared link,
    // so inlining CSS removes a render-blocking request (better FCP/LCP on mobile).
    inlineCss: true,
    // Accept Server Actions (admin login/logout) when the site is opened through the tunnel
    serverActions: { allowedOrigins: ACTION_ORIGINS },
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
