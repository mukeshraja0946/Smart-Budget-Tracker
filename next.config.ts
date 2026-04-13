
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // This is to fix a build error with handlebars, which is used by genkit.
    // We are telling webpack to not bundle these on the client.
    if (!isServer) {
      config.externals.push('handlebars');
      config.externals.push('@genkit-ai/google-genai');
    }
    return config;
  }
};

export default nextConfig;
