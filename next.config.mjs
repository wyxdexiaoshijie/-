/** @type {import('next').NextConfig} */
const nextConfig = {
  // // 只在部署环境使用 basePath，本地开发时不使用
  // basePath: process.env.NODE_ENV === 'production' ? '/port-3000' : '',
  // 静态资源也使用相同的前缀，确保路径一致性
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
  // 添加CORS头配置
  async headers() {
    return [
      {
        // 为所有API路由添加CORS头
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
      {
        // 为音乐文件添加CORS头
        source: '/music/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET',
          },
        ],
      },
    ]
  },
}

export default nextConfig
