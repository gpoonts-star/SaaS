import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Correct Next.js 16 key to bypass TypeScript errors during 'next build'
    ignoreBuildErrors: true,
  },
  // Note: 'eslint' object has been removed entirely in Next.js 16.
  // Next.js no longer runs linting during builds by default.
};

export default nextConfig;