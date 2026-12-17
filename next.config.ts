import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['node:sqlite', '@libsql/client'],
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
