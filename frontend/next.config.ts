import type { NextConfig } from "next";

// `pnpm dev` serves the storefront on :3000 and the NestJS API on :4000, so the browser's
// same-origin `/api/v1` calls are proxied to the API. Under Vercel (`vercel dev` and deployments)
// the top-level rewrites in vercel.json route `/api/*` to the `backend` service instead, and
// these rewrites stay disabled.
const devApiOrigin = process.env.DEV_API_ORIGIN ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    if (process.env.NODE_ENV !== "development" || process.env.VERCEL) return [];
    return [{ source: "/api/:path*", destination: `${devApiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
