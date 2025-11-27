/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... các cấu hình khác của bạn có thể đã có ở đây
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'platform-lookaside.fbsbx.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      }
      // Bạn có thể thêm các hostname khác ở đây
    ],
  },
};

module.exports = nextConfig;