import { useState } from 'react';
import { FileText, Monitor } from 'lucide-react';
import { Choices, Steps, type VizProps } from './CallbackFlowViz';

function Addition() {
  const [friend, choose] = useState(0);
  const [explicit, toggle] = useState(0);
  return (
    <>
      <Choices label="重载形式" items={['成员重载', '非成员友元']} value={friend} onChange={choose} />
      <Choices label="构造函数" items={['允许隐式转换', 'explicit']} value={explicit} onChange={toggle} />
      <pre>{`${explicit ? 'explicit ' : ''}Z(int);
${friend ? 'friend Z operator+(Z, Z);' : 'Z operator+(Z) const;'}`}</pre>
      <div className="av-grid" aria-live="polite">
        {['z + 27', '27 + z'].map((expr, i) => {
          const missing = i === 1 && !friend;
          const call = friend
            ? i
              ? 'operator+(27, z)'
              : 'operator+(z, 27)'
            : i
              ? '(27).operator+(z)'
              : 'z.operator+(27)';
          const ok = !missing && !explicit;
          return (
            <div key={expr} className="av-slot">
              <strong>{expr}</strong>
              <code>{call}</code>
              <div className={`av-note ${ok ? 'av-ok' : 'av-bad'}`}>
                <b>{ok ? '可编译' : '编译失败'}</b>
                <p>
                  {missing
                    ? '左侧 int 没有成员 operator+，不会先转成 Z 再查找成员。'
                    : explicit
                      ? '实参 27 不能隐式转为 Z。写成 Z(27) 即可。'
                      : `第${friend && !i ? '二' : '一'}个显式实参由 27 转为 Z(27)。`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <small>假设 z 的类型为 Z，只有所示重载。友元版本是普通非成员函数，两个参数都可参与隐式转换。</small>
    </>
  );
}

function Output() {
  const [file, choose] = useState(0);
  const [step, set] = useState(0);
  const stream = file ? 'ofs' : 'cout';
  const Icon = file ? FileText : Monitor;
  return (
    <>
      <Choices
        label="输出目标"
        items={['cout · 控制台', 'ofstream · 文件']}
        value={file}
        onChange={(i) => {
          choose(i);
          set(0);
        }}
      />
      <pre>{`ostream& operator<<(ostream& out, const Z& obj) {
  out << obj.value;
  return out;
}`}</pre>
      <div className="av-expression">
        <code>
          <mark data-lit={!step}>{stream}</mark>
          <mark data-lit={step === 1}> &lt;&lt; obj</mark>
          <mark data-lit={step === 2}> &lt;&lt; '\n'</mark>;
        </code>
      </div>
      <div className="av-grid">
        <div className="av-slot" data-lit={step < 2}>
          <small>形参引用 · obj.value = 18</small>
          <strong>out → {stream}</strong>
        </div>
        <div className="av-slot" data-lit={step > 0}>
          <small>
            <Icon />
            {file ? '已打开的文件' : '控制台'}
          </small>
          <strong>{['等待写入', '18', '18\\n'][step]}</strong>
        </div>
      </div>
      <p className="av-note" role="status">
        {
          [
            `第一个 << 把 ${stream} 绑定给 out。`,
            `写入 18，return out 返回同一个 ${stream} 的引用。`,
            '第二个 << 接着向同一目标写换行符。若函数内写死 cout，文件就收不到对象的内容。',
          ][step]
        }
      </p>
      <Steps step={step} set={set} last={2} />
    </>
  );
}

function Increment() {
  const [step, set] = useState(0);
  const lines = ['b = a++;  ++a;', 'Counter temp = *this;', '++value;', 'return temp;', '++a;'];
  return (
    <>
      <div className="av-expression">
        <code>
          <mark data-lit={step > 0 && step < 4}>b = a++;</mark> <mark data-lit={step === 4}>++a;</mark>
        </code>
      </div>
      <div className="av-flow" aria-live="polite">
        {['a', 'temp', 'b'].map((name, i) => (
          <div className="av-slot" key={name} data-lit={[2, 1, 3][i] === step || (!i && step === 4)}>
            <small>{['原对象', '旧值快照', '接收结果'][i]}</small>
            <strong>
              {name} ={' '}
              {
                [
                  step === 4 ? 12 : step >= 2 ? 11 : 10,
                  step === 0 ? '—' : step >= 3 ? '已返回' : 10,
                  step >= 3 ? 10 : '—',
                ][i]
              }
            </strong>
          </div>
        ))}
      </div>
      <code>{lines[step]}</code>
      <p className="av-note" role="status">
        {
          [
            '先看后置自增。赋给 b 的会是哪一个值？',
            '后置 operator++(int) 先保存 a 的旧值。',
            'a 已经加一，temp 仍保留 10。',
            '按值返回旧快照给 b，局部名 temp 的作用域结束。',
            '前置 operator++() 直接增加 a 并返回自身引用，b 保持 10。',
          ][step]
        }
      </p>
      <small>后置签名中的 int 是区分重载的哑元。写 a++ 时编译器传入 0，它不表示增量。</small>
      <Steps step={step} set={set} last={4} />
    </>
  );
}

export function OperatorExpandViz({ className = '' }: VizProps) {
  const [tab, show] = useState(0);
  return (
    <div className={`av ${className}`}>
      <Choices
        tabs
        label="重载展开"
        items={['加法候选', 'ostream& 链式输出', '前置与后置 ++']}
        value={tab}
        onChange={show}
      />
      {[<Addition />, <Output />, <Increment />][tab]}
    </div>
  );
}
