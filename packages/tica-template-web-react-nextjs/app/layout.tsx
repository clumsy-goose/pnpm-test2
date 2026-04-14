import './globals.css';

export const metadata = {
  title: 'outputFileTracingExcludes 测试项目',
  description: '用于测试 Next.js outputFileTracingExcludes 配置对各功能的影响',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <nav>
          <a href="/">首页</a>
          <a href="/test-image">图片优化(sharp)</a>
          <a href="/test-ssr">SSR 数据获取</a>
          <a href="/test-client">客户端交互(ahooks)</a>
          <a href="/test-workspace">Workspace依赖</a>
          <a href="/test-xss">XSS过滤</a>
        </nav>
        <div className="container">{children}</div>
      </body>
    </html>
  );
}
