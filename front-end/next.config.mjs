/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // allowedDevOrigins: ["192.168.0.104" , "pakbazar.vercel.app"],

images: {
    qualities: [70, 75, 80],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.dummyjson.com', // Allows ANY subdomain of dummyjson
      },
      {
        protocol: 'https',
        hostname: '**.photos', // Covers picsum.photos
      },
      {
        protocol: 'https',
        hostname: '**.unsplash.com',
      },
    ],
  },

  // 🔥 ADD THIS (IMPORTANT)
 async redirects() {
    return [
      { source: "/signUp", destination: "/sign-up", permanent: true },
      { source: "/verify_otp", destination: "/verify-otp", permanent: true },
      { source: "/resend_otp", destination: "/resend-otp", permanent: true },
      { source: "/terms", destination: "/terms-condition", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://pak-bazar-api.vercel.app/api/:path*",
      },
    ];
  },
};

export default nextConfig;
