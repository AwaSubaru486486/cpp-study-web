import { useState } from 'react';
import { LockKeyhole, LockKeyholeOpen, Minus } from 'lucide-react';
import { Choices, type VizProps } from './CallbackFlowViz';

const locks = [
  ['const int* p', true, false, true, null, 'const 修饰 int。p 能换地址，通过 *p 只能读。'],
  ['int* const p', false, true, true, null, 'const 修饰 p。初始化后地址固定，*p 仍可写。'],
  ['const int* const p', false, false, true, null, '两个 const 分别锁住指向和经由指针的写入路径。'],
  ['const int& r = a', false, false, true, null, '引用不能重新绑定。r = b 是向 a 赋值，经只读引用会被拒绝。'],
  [
    'void show() const',
    null,
    false,
    true,
    true,
    '在 show 内，普通成员只读。外部仍可通过非常量对象的公开接口修改它。',
  ],
  ['mutable int cache', null, false, true, true, '在 const 成员函数中，cache 可更新，普通成员仍受保护。'],
] as const;

function Permissions() {
  const [index, set] = useState(0);
  const row = locks[index];
  return (
    <>
      <Choices label="声明" items={locks.map((r) => r[0])} value={index} onChange={set} />
      <code>
        {index < 3
          ? `int a = 1, b = 2; ${row[0]} = &a;`
          : index === 3
            ? 'int a = 1; const int& r = a;'
            : 'void show() const { /* 访问成员 */ }'}
      </code>
      <div className="av-grid av-gates" aria-live="polite">
        {['改指向', '改值', '原变量改值', '改 mutable'].map((name, i) => {
          const allowed = row[i + 1];
          const Icon = allowed === null ? Minus : allowed ? LockKeyholeOpen : LockKeyhole;
          const detail = [
            index === 3 ? '重新绑定 r' : 'p = &b',
            index < 3 ? '*p = 9' : index === 3 ? 'r = 9' : 'value++',
            index < 4 ? 'a = 9' : '外部调用非 const 接口',
            'cache++',
          ][i];
          return (
            <div
              key={name}
              className={`av-note ${allowed === null ? 'av-na' : allowed ? 'av-ok' : 'av-bad'}`}
            >
              <b>
                <Icon />
                {name} · {allowed === null ? '不适用' : allowed ? '允许' : '锁定'}
              </b>
              {allowed !== null && <code>{detail}</code>}
            </div>
          );
        })}
      </div>
      <p className="av-note">{row[5]}</p>
    </>
  );
}

const passes = [
  [
    'goodGay(&b)',
    'goodGay',
    'Building',
    'Building 声明了 friend void goodGay(Building*)，函数体可读 b 的私有成员。',
  ],
  ['main()', 'main', 'Building', 'main 可以调用 goodGay，但自己没有获得访问权。'],
  [
    '反向访问',
    'Building',
    'Inspector',
    '即使 Building 声明 Inspector 为友元，Building 也无权反向访问 Inspector。',
  ],
  ['友元的派生类', 'Junior', 'Building', 'Junior 继承自友元类 Inspector，友元权限不会随继承传给它。'],
  [
    '友元的友元',
    'Partner',
    'Building',
    'Inspector 把 Partner 声明为友元。Building 没有给 Partner 授权，友元关系不能传递。',
  ],
];

function Friends() {
  const [index, set] = useState(0);
  const [, from, to, note] = passes[index];
  return (
    <>
      <Choices label="访问场景" items={passes.map((r) => r[0])} value={index} onChange={set} />
      <pre>
        {'class Building {\n  friend void goodGay(Building*);\n  friend class Inspector;\n  int secret;\n};'}
      </pre>
      <svg
        className="av-svg av-pass"
        viewBox="0 0 440 120"
        role="img"
        aria-label={`${from} 访问 ${to} 私有成员，${index ? '拒绝' : '允许'}`}
      >
        <rect x="2" y="27" width="130" height="60" rx="9" />
        <rect x="308" y="27" width="130" height="60" rx="9" />
        <text x="67" y="62">
          {from}
        </text>
        <text x="373" y="52">
          {to}
        </text>
        <text x="373" y="73">
          private
        </text>
        <g
          color={index ? 'var(--danger)' : 'var(--success)'}
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        >
          <path d={index ? 'M132 57H210 M201 49l9 8-9 8' : 'M132 57H308 M299 49l9 8-9 8'} />
          <path d={index ? 'M220 28V86 M228 28V86' : 'M220 22V41 M220 73V92'} strokeWidth="5" />
          <text x="220" y="111" stroke="none" style={{ fill: 'currentColor' }}>
            {index ? '拒绝访问' : '允许访问'}
          </text>
        </g>
      </svg>
      <p role="status" className={`av-note ${index ? 'av-bad' : 'av-ok'}`}>
        {note}
      </p>
    </>
  );
}

export function ConstFriendLockViz({ className = '' }: VizProps) {
  const [tab, show] = useState(0);
  return (
    <div className={`av ${className}`}>
      <Choices
        tabs
        label="访问权限"
        items={['const 位置锁', 'friend 单向通行证']}
        value={tab}
        onChange={show}
      />
      {tab ? <Friends /> : <Permissions />}
    </div>
  );
}
