const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'standalone',
  // outputFileTracingRoot: path.join(__dirname, '../../'),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
  },

  // ========================================
  // outputFileTracingExcludes 测试配置
  // 修改此处后运行 pnpm run build 再用 pnpm run start 或 edgeone pages build 验证
  // ========================================
  // outputFileTracingExcludes: {
  //   '*': [
  //     '@swc/core-darwin-*',
  //     '@swc/core-win32-*',
  //     '@esbuild/darwin-*',
  //     '@esbuild/win32-*',
  //     '@img/sharp-libvips-darwin-*',
  //     '@img/sharp-darwin-*',
  //     '@img/sharp-win32-*',
  //     'typescript',
  //     'uglify-js',
  //   ],
  // },
};

module.exports = nextConfig;
