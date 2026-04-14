import { formatDate } from 'common';

export const dynamic = 'force-dynamic';

async function getServerData() {
  const timestamp = new Date();
  const nodeVersion = process.version;
  const platform = process.platform;
  const arch = process.arch;

  let swcHelpersAvailable = false;
  try {
    require('@swc/helpers');
    swcHelpersAvailable = true;
  } catch {
    swcHelpersAvailable = false;
  }

  return {
    timestamp: timestamp.toISOString(),
    formattedTime: formatDate(timestamp),
    nodeVersion,
    platform,
    arch,
    swcHelpersAvailable,
    env: process.env.NEXT_PUBLIC_ENV || 'unknown',
    pid: process.pid,
  };
}

export default async function TestSSRPage() {
  const data = await getServerData();

  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>测试：SSR 数据获取</h1>

      <div className="card">
        <h2>测试目标</h2>
        <p>
          验证 Server Component 在运行时能正常执行，包括：动态数据获取、
          <code>@swc/helpers</code> 运行时可用性、workspace 包引用。
        </p>
      </div>

      <div className="card">
        <h2>服务端运行时信息</h2>
        <p>以下数据在服务端实时生成（每次刷新应变化）：</p>
        <table className="result-table">
          <tbody>
            <tr>
              <td>服务端时间</td>
              <td>{data.formattedTime}</td>
            </tr>
            <tr>
              <td>ISO 时间</td>
              <td>{data.timestamp}</td>
            </tr>
            <tr>
              <td>Node.js 版本</td>
              <td>{data.nodeVersion}</td>
            </tr>
            <tr>
              <td>运行平台</td>
              <td>{data.platform} / {data.arch}</td>
            </tr>
            <tr>
              <td>环境变量 NEXT_PUBLIC_ENV</td>
              <td>{data.env}</td>
            </tr>
            <tr>
              <td>进程 PID</td>
              <td>{data.pid}</td>
            </tr>
            <tr>
              <td>@swc/helpers 可用</td>
              <td>
                <span className={`badge ${data.swcHelpersAvailable ? 'badge-ok' : 'badge-fail'}`}>
                  {data.swcHelpersAvailable ? '是' : '否'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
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
              <td><code>@swc/helpers</code></td>
              <td><span className="badge badge-fail">严重</span> JSX 运行时崩溃，所有页面 500</td>
            </tr>
            <tr>
              <td><code>@swc/core*</code></td>
              <td><span className="badge badge-ok">安全</span> 仅构建时需要</td>
            </tr>
            <tr>
              <td><code>typescript</code></td>
              <td><span className="badge badge-ok">安全</span> 仅构建时类型检查</td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
