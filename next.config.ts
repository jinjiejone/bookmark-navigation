import type { NextConfig } from "next";

/**
 * Next.js 生产环境配置
 * 优化构建性能、安全性和资源加载
 */
const nextConfig: NextConfig = {
  // 生产环境优化配置
  typescript: {
    // 构建时忽略TypeScript错误（仅在开发环境）
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  eslint: {
    // 构建时忽略ESLint错误（仅在开发环境）
    ignoreDuringBuilds: process.env.NODE_ENV === 'development',
  },
  
  // 压缩配置
  compress: true,
  
  // 图片优化配置
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // 实验性功能
  experimental: {
    // 优化字体加载
    optimizePackageImports: ['react-icons', 'lucide-react'],
    // 启用服务器组件
    serverComponentsExternalPackages: ['sharp'],
  },
  
  // 输出配置
  output: 'standalone',
  
  // 性能优化
  poweredByHeader: false,
  reactStrictMode: true,
  
  // 环境变量配置
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // 头部配置
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  
  // 重定向配置
  async redirects() {
    return [];
  },
};

export default nextConfig;
