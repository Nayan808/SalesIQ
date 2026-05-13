/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // react-simple-maps uses canvas in tests; ignore in browser bundle
    config.resolve.fallback = { ...config.resolve.fallback, canvas: false };
    return config;
  },
};

module.exports = nextConfig;
