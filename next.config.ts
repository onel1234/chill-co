import type { NextConfig } from "next";
import { siteUrl, storefrontPaths } from "./lib/site";

const nextConfig: NextConfig = {
  async redirects() {
    // Redirect public pages while keeping existing account and checkout sessions on their original host.
    const paths = [...storefrontPaths, '/product/:slug', '/robots.txt', '/sitemap.xml'];

    return paths.map((path) => ({
      source: path,
      has: [{ type: 'host', value: 'chill-co\\.vercel\\.app' }],
      destination: `${siteUrl}${path}`,
      permanent: true,
    }));
  },
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;
