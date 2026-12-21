import { useState } from 'react';
import { Choices, Steps, type VizProps } from './CallbackFlowViz';

function Order() {
  const [decl, declare] = useState(0);
  const [list, write] = useState(1);
  const [first, second] = decl ? ['b', 'a'] : ['a', 'b'];
  const orders = ['a → b', 'b → a'];
  return (
    <>
      <Choices label="类内声明" items={orders} value={decl} onChange={declare} />
      <Choices label="初始化列表" items={orders} value={list} onChange={write} />
      <pre>{`struct Pair {
  Item ${first}, ${second};
  Pair() : ${list ? 'b(2), a(1)' : 'a(1), b(2)'} {}
};`}</pre>
      <div className="av-track" aria-live="polite">
        {[first, second, second, first].map((name, i) => (
          <div key={i}>
            <small>
              0{i + 1} · {i < 2 ? '构造' : '析构'}
            </small>
            <strong>{name}</strong>
          </div>
        ))}
      </div>
      <p role="status" className={`av-note ${list !== decl ? 'av-warn' : 'av-ok'}`}>
        {list !== decl ? '书写顺序与声明相反。即使排在列表末尾，' : '两处顺序一致。'}
        {first} 先构造、最后析构。只换列表顺序，时间轴不会变。
      </p>
    </>
  );
}

function Chain() {
  const [ref, change] = useState(0);
  const [step, set] = useState(0);
  return (
    <>
      <Choices
        label="返回类型"
        items={['Counter', 'Counter&']}
        value={ref}
        onChange={(i) => {
          change(i);
          set(0);
        }}
      />
      <pre>{`Counter${ref ? '&' : ''} add(int n) {
  value += n;
  return *this;
}`}</pre>
      <div className="av-expression">
        <code>
          a<mark data-lit={step === 1}>.add(10)</mark>
          <mark data-lit={step === 2}>.add(10)</mark>;
        </code>
      </div>
      <div className="av-grid" aria-live="polite">
        <div className="av-slot" data-lit={step < 2 || !!ref}>
          <small>原对象 · #1</small>
          <strong>a = {10 + 10 * (ref ? step : Math.min(1, step))}</strong>
        </div>
        <div className="av-slot" data-lit={!ref && step === 2}>
          <small>{ref ? '返回引用 · 同一个 #1' : '首次返回 · 临时副本 #2'}</small>
          <strong>{!step ? '尚未返回' : ref ? '别名 → a' : `副本 = ${10 + step * 10}`}</strong>
        </div>
      </div>
      <p role="status" className="av-note">
        {!step
          ? '从 a = 10 开始。注意第二个点号左边是谁。'
          : ref
            ? '返回引用始终指向 a。两次 add 都修改 #1。'
            : step === 1
              ? '先把 a 加到 20，再复制到 #2。下一次调用落在副本上。'
              : '第二次加法只把 #2 改到 30，a 仍是 20。图中停在语句结束前，随后临时对象销毁。'}
      </p>
      <Steps step={step} last={2} set={set} />
    </>
  );
}

export function CtorChainViz({ className = '' }: VizProps) {
  const [tab, show] = useState(0);
  return (
    <div className={`av ${className}`}>
      <Choices
        tabs
        label="构造与返回"
        items={['成员初始化顺序', '链式 return *this']}
        value={tab}
        onChange={show}
      />
      {tab ? <Chain /> : <Order />}
    </div>
  );
}
