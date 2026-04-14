export default function Home() {
  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>
        outputFileTracingExcludes 测试项目
      </h1>

      <div className="card">
        <h2>测试说明</h2>
        <p>
          本项目用于验证 <code>next.config.js</code> 中{' '}
          <code>outputFileTracingExcludes</code>{' '}
          配置是否会影响运行时功能。每个页面测试一个可能受影响的场景。
        </p>
      </div>

      <div className="card">
        <h2>测试矩阵</h2>
        <table className="result-table">
          <thead>
            <tr>
              <th>测试页面</th>
              <th>涉及的包</th>
              <th>排除风险</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><a href="/test-image">/test-image</a></td>
              <td><code>sharp</code>, <code>@img/sharp-*</code></td>
              <td><span className="badge badge-fail">高</span></td>
              <td>next/image 图片优化，排除 sharp 会导致图片请求 500</td>
            </tr>
            <tr>
              <td><a href="/test-ssr">/test-ssr</a></td>
              <td><code>@swc/helpers</code></td>
              <td><span className="badge badge-fail">高</span></td>
              <td>SSR 页面渲染，排除 @swc/helpers 会导致 JSX 运行时崩溃</td>
            </tr>
            <tr>
              <td><a href="/test-client">/test-client</a></td>
              <td><code>ahooks</code>, <code>react</code></td>
              <td><span className="badge badge-warn">中</span></td>
              <td>客户端 hooks 交互，测试 React 运行时是否正常</td>
            </tr>
            <tr>
              <td><a href="/test-workspace">/test-workspace</a></td>
              <td><code>common (workspace:*)</code></td>
              <td><span className="badge badge-warn">中</span></td>
              <td>Workspace 依赖追踪，验证 monorepo 内部包是否被正确 trace</td>
            </tr>
            <tr>
              <td><a href="/test-xss">/test-xss</a></td>
              <td><code>xss</code></td>
              <td><span className="badge badge-ok">低</span></td>
              <td>第三方纯 JS 包在服务端的使用</td>
            </tr>
            <tr>
              <td><a href="/api/health">/api/health</a></td>
              <td><code>axios</code>, <code>common</code></td>
              <td><span className="badge badge-warn">中</span></td>
              <td>API Route，测试服务端依赖在 API 路由中的可用性</td>
            </tr>
            <tr>
              <td><a href="/api/trace-report">/api/trace-report</a></td>
              <td>所有 nft trace 文件</td>
              <td>-</td>
              <td>输出 trace 分析报告，对比排除前后差异</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>测试方法</h2>
        <ol style={{ paddingLeft: 20, lineHeight: 2 }}>
          <li>
            修改 <code>next.config.js</code> 中的{' '}
            <code>outputFileTracingExcludes</code> 配置
          </li>
          <li>
            运行 <code>pnpm run build</code> 构建项目
          </li>
          <li>
            运行 <code>pnpm run start</code> 或{' '}
            <code>edgeone pages build</code> 部署
          </li>
          <li>逐个访问上述页面，检查功能是否正常</li>
          <li>
            访问 <code>/api/trace-report</code> 查看 trace 分析报告
          </li>
        </ol>
      </div>
    </main>
  );
}
