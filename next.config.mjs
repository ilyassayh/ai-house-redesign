/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: 'standalone', // Required for Docker
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wjbmcwtagfeonlxcxiyk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
