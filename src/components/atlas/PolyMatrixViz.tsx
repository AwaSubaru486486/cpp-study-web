import { useState } from 'react';
import { Choices, type VizProps } from './CallbackFlowViz';

const cases = [
  ['自动对象', 'Son a;  // 离开作用域', '自动析构先执行 ~Son()，再执行 ~Base()，不需要 delete。'],
  ['Son* 释放', 'Son* q = new Son; delete q;', '指针类型匹配实际对象，依次执行 ~Son()、~Base()。'],
  [
    '虚析构 Base*',
    'virtual ~Base() = default;',
    '通过 Base* 删除 new Son 得到的对象，先调用 ~Son()，再调用 ~Base()。',
  ],
  [
    '非虚析构 Base*',
    '~Base() = default;',
    '未定义行为（UB）。通过非虚析构的 Base* 删除 Son 对象，无法保证任何析构结果。',
  ],
  [
    '纯虚析构',
    'virtual ~Base() = 0;\n// 类外定义\nBase::~Base() {}',
    'Base 成为抽象类。Son 析构时仍需调用基类析构函数，所以纯虚析构也要提供定义。',
  ],
];

export function PolyMatrixViz({ className = '' }: VizProps) {
  const [cell, pick] = useState(0);
  const [scenario, change] = useState(0);
  const heap = cell >= 2;
  const virtual = cell % 2 === 0;
  return (
    <div className={`av ${className}`}>
      <div className="av-matrix" role="group" aria-label="选择对象存储方式和 show 的虚函数开关">
        <small>p-&gt;show()</small>
        <b>virtual ON</b>
        <b>virtual OFF</b>
        {[0, 1].map((row) => (
          <div className="av-mrow" key={row}>
            <b>{row ? '堆对象' : '栈对象'}</b>
            {['Son', 'Base'].map((type, col) => (
              <button
                type="button"
                key={type}
                aria-label={`${row ? '堆' : '栈'}对象，virtual ${col ? 'OFF' : 'ON'}，调用 ${type}::show`}
                aria-pressed={cell === 2 * row + col}
                onClick={() => pick(2 * row + col)}
              >
                <code>{type}::show()</code>
              </button>
            ))}
          </div>
        ))}
      </div>
      <pre>{`// Base 中声明 ${virtual ? 'virtual ' : ''}void show();
${heap ? 'Base* p = new Son;' : 'Son a; Base* p = &a;'}
p->show();`}</pre>
      <div className="av-flow" aria-live="polite">
        <div className="av-slot" data-lit={!virtual}>
          <small>静态类型</small>
          <strong>p · Base*</strong>
          <code>*p · Base</code>
        </div>
        <div className="av-slot" data-lit={virtual}>
          <small>动态类型</small>
          <strong>*p · Son</strong>
        </div>
        <div className="av-slot" data-lit>
          <small>实际调用</small>
          <strong>{virtual ? 'Son' : 'Base'}::show()</strong>
        </div>
      </div>
      <p role="status" className="av-note">
        {virtual
          ? '虚调用看实际对象，栈上的 Son 也能触发多态。'
          : '普通调用看静态类型，new 不会让函数变成虚函数。'}
        {heap ? '这里由创建者负责 delete p，须确保 Base 析构为虚。' : 'a 自动析构，不能 delete p。'}
      </p>
      <h3>析构安全诊断</h3>
      <small>下面单独检查释放方式。show 的 virtual 不会自动赋给析构函数。</small>
      <Choices label="释放场景" items={cases.map((c) => c[0])} value={scenario} onChange={change} />
      <pre>
        {cases[scenario][1]}
        {scenario >= 2 && '\n// 使用处\nBase* p = new Son; delete p;'}
      </pre>
      <p role="status" className={`av-note ${scenario === 3 ? 'av-bad' : 'av-ok'}`}>
        {cases[scenario][2]}
      </p>
    </div>
  );
}
