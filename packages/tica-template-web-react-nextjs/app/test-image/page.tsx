import Image from 'next/image';

export default function TestImagePage() {
  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>
        测试：图片优化 (sharp)
      </h1>

      <div className="card">
        <h2>测试目标</h2>
        <p>
          <code>next/image</code> 组件会在服务端调用 <code>sharp</code>{' '}
          进行图片优化（格式转换、尺寸调整）。如果{' '}
          <code>outputFileTracingExcludes</code> 排除了 <code>sharp</code> 或{' '}
          <code>@img/sharp-*</code>，图片请求将返回 500 错误。
        </p>
      </div>

      <div className="card">
        <h2>测试 1：next/image 远程图片</h2>
        <p>如果下方图片正常显示，说明 sharp 在运行时可用：</p>
        <div style={{ marginTop: 12, position: 'relative', width: 400, height: 300 }}>
          <Image
            src="https://picsum.photos/800/600"
            alt="测试远程图片优化"
            width={400}
            height={300}
            style={{ borderRadius: 8 }}
          />
        </div>
      </div>

      <div className="card">
        <h2>测试 2：next/image 不同尺寸</h2>
        <p>不同尺寸的图片优化请求：</p>
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <Image
            src="https://picsum.photos/200/200"
            alt="小图"
            width={100}
            height={100}
            style={{ borderRadius: 8 }}
          />
          <Image
            src="https://picsum.photos/400/400"
            alt="中图"
            width={200}
            height={200}
            style={{ borderRadius: 8 }}
          />
        </div>
      </div>

      <div className="card">
        <h2>排除影响说明</h2>
        <table className="result-table">
          <thead>
            <tr>
              <th>排除项</th>
              <th>影响</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>sharp</code></td>
              <td><span className="badge badge-fail">严重</span> 图片优化完全不可用</td>
            </tr>
            <tr>
              <td><code>@img/sharp-libvips-darwin-*</code></td>
              <td><span className="badge badge-ok">安全</span> 仅排除 macOS 二进制，Linux 部署不受影响</td>
            </tr>
            <tr>
              <td><code>@img/sharp-libvips-linux-*</code></td>
              <td><span className="badge badge-fail">严重</span> Linux 部署环境 sharp 不可用</td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
