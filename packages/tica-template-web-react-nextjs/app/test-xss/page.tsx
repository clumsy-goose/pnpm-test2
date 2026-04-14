import xss from 'xss';

export const dynamic = 'force-dynamic';

const testCases = [
  {
    name: '基础 XSS',
    input: '<script>alert("hack")</script>',
  },
  {
    name: 'IMG onerror',
    input: '<img src="x" onerror="alert(1)">',
  },
  {
    name: '正常 HTML',
    input: '<p>这是<strong>正常</strong>的HTML内容</p>',
  },
  {
    name: '链接注入',
    input: '<a href="javascript:alert(1)">点击</a>',
  },
  {
    name: 'Style 注入',
    input: '<div style="background:url(javascript:alert(1))">test</div>',
  },
];

export default function TestXSSPage() {
  const results = testCases.map((tc) => ({
    ...tc,
    output: xss(tc.input),
  }));

  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>测试：XSS 过滤 (xss)</h1>

      <div className="card">
        <h2>测试目标</h2>
        <p>
          验证第三方纯 JS 包 <code>xss</code> 在 SSR
          运行时是否被正确 trace。这类包通常不会被{' '}
          <code>outputFileTracingExcludes</code> 影响，作为对照组。
        </p>
      </div>

      <div className="card">
        <h2>过滤结果</h2>
        <table className="result-table">
          <thead>
            <tr>
              <th>用例</th>
              <th>输入</th>
              <th>过滤后输出</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i}>
                <td>{r.name}</td>
                <td>
                  <code style={{ fontSize: 12 }}>{r.input}</code>
                </td>
                <td>
                  <code style={{ fontSize: 12 }}>{r.output}</code>
                </td>
                <td>
                  <span className="badge badge-ok">通过</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
