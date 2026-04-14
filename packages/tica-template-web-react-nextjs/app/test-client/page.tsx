'use client';

import { useState } from 'react';
import { useToggle, useCounter, useLocalStorageState } from 'ahooks';

export default function TestClientPage() {
  const [visible, { toggle }] = useToggle(false);
  const [counter, { inc, dec, reset }] = useCounter(0);
  const [note, setNote] = useLocalStorageState<string>('test-note', {
    defaultValue: '',
  });
  const [inputVal, setInputVal] = useState('');

  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>
        测试：客户端交互 (ahooks)
      </h1>

      <div className="card">
        <h2>测试目标</h2>
        <p>
          验证客户端 React 运行时和第三方 hooks 库 (<code>ahooks</code>)
          是否正常工作。这些功能不依赖被排除的包，但能验证 React hydration 是否正常。
        </p>
      </div>

      <div className="card">
        <h2>测试 1：useToggle</h2>
        <button onClick={toggle} style={{ padding: '8px 16px', cursor: 'pointer' }}>
          切换显示
        </button>
        {visible && (
          <p style={{ marginTop: 8, color: '#155724', fontWeight: 600 }}>
            显示成功！useToggle 正常工作
          </p>
        )}
      </div>

      <div className="card">
        <h2>测试 2：useCounter</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => dec()} style={{ padding: '8px 16px', cursor: 'pointer' }}>
            -1
          </button>
          <span style={{ fontSize: 24, fontWeight: 600, minWidth: 60, textAlign: 'center' }}>
            {counter}
          </span>
          <button onClick={() => inc()} style={{ padding: '8px 16px', cursor: 'pointer' }}>
            +1
          </button>
          <button onClick={reset} style={{ padding: '8px 16px', cursor: 'pointer', marginLeft: 8 }}>
            重置
          </button>
        </div>
      </div>

      <div className="card">
        <h2>测试 3：useLocalStorageState</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="输入内容，会持久化到 localStorage"
            style={{ flex: 1, padding: '8px 12px', border: '1px solid #ddd', borderRadius: 4 }}
          />
          <button
            onClick={() => { setNote(inputVal); setInputVal(''); }}
            style={{ padding: '8px 16px', cursor: 'pointer' }}
          >
            保存
          </button>
        </div>
        {note && (
          <p style={{ marginTop: 8, color: '#666' }}>
            已保存的内容: <strong>{note}</strong>
          </p>
        )}
      </div>
    </main>
  );
}
