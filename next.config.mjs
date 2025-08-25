/** @type {import('next').NextConfig} */
const nextConfig = {
  // // 只在部署环境使用 basePath，本地开发时不使用
  // basePath: process.env.NODE_ENV === 'production' ? '/port-3000' : '',
  // // 静态资源也使用相同的前缀，确保路径一致性
  // assetPrefix: process.env.NODE_ENV === 'production' ? '/port-3000' : '',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
