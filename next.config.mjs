/** @type {import('next').NextConfig} */
const nextConfig = {
  // API-Football's free plan allows 10 requests a minute: a page may wait a minute for the limit to reset
  staticPageGenerationTimeout: 180,
  experimental: {
    // Build all pages in one worker: they then share one data load (6 requests to football-data.org,
    // whose free plan allows 10 a minute) instead of every worker fetching on its own.
    staticGenerationMinPagesPerWorker: 25,
    // a page whose data load still failed after the API retries gets one more try before the build fails
    staticGenerationRetryCount: 1,
  },
};

export default nextConfig;
