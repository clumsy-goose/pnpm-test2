import { formatDate, sanitizeInput, generateId } from 'common';

export const dynamic = 'force-dynamic';

export default function TestWorkspacePage() {
  const now = new Date();
  const formatted = formatDate(now);
  const sanitized = sanitizeInput('<script>alert("xss")</script>');
  const id = generateId('test');

  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>
        测试：Workspace 依赖 (common)
      </h1>

      <div className="card">
        <h2>测试目标</h2>
        <p>
          验证 monorepo 中通过 <code>workspace:*</code> 引用的{' '}
          <code>common</code> 包在 SSR 运行时是否被正确 trace 和打包。
        </p>
      </div>

      <div className="card">
        <h2>common.formatDate()</h2>
        <p>输入: <code>new Date()</code></p>
        <p>
          输出: <strong>{formatted}</strong>
        </p>
        <p style={{ color: formatted ? '#155724' : '#721c24' }}>
          <span className={`badge ${formatted ? 'badge-ok' : 'badge-fail'}`}>
            {formatted ? '通过' : '失败'}
          </span>
        </p>
      </div>

      <div className="card">
        <h2>common.sanitizeInput()</h2>
        <p>
          输入: <code>{'<script>alert("xss")</script>'}</code>
        </p>
        <p>
          输出: <strong>{sanitized}</strong>
        </p>
        <p style={{ color: sanitized.includes('&lt;') ? '#155724' : '#721c24' }}>
          <span
            className={`badge ${sanitized.includes('&lt;') ? 'badge-ok' : 'badge-fail'}`}
          >
            {sanitized.includes('&lt;') ? '通过' : '失败'}
          </span>
          {' '}HTML 标签已被转义
        </p>
      </div>

      <div className="card">
        <h2>common.generateId()</h2>
        <p>
          输入: <code>generateId(&apos;test&apos;)</code>
        </p>
        <p>
          输出: <strong>{id}</strong>
        </p>
        <p style={{ color: id.startsWith('test_') ? '#155724' : '#721c24' }}>
          <span
            className={`badge ${id.startsWith('test_') ? 'badge-ok' : 'badge-fail'}`}
          >
            {id.startsWith('test_') ? '通过' : '失败'}
          </span>
        </p>
      </div>
    </main>
  );
}
