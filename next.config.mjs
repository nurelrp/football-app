/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Build all pages in one worker: they then share one data load (6 requests to football-data.org,
    // whose free plan allows 10 a minute) instead of every worker fetching on its own.
    staticGenerationMinPagesPerWorker: 25,
  },
};

export default nextConfig;
