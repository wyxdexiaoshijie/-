/** @type {import('next').NextConfig} */
const nextConfig = {
  // 只在部署环境使用 basePath，本地开发时不使用
  basePath: process.env.NODE_ENV === 'production' ? '/port-3000' : '',
  // 静态资源不使用 basePath 前缀，使用绝对路径
  assetPrefix: process.env.NODE_ENV === 'production' ? '/' : '',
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
