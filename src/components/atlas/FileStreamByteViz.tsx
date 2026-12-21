import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Choices, Steps, type VizProps } from './CallbackFlowViz';

const texts = ['red fox\nhi', '  A B\n\nC\n'];
const methods = ['ifs >> buf', 'ifs.getline(buf, 16)', 'std::getline(ifs, s)', 'ifs.get(ch)'];
const symbol = (c: string) => (c === '\n' ? '\\n' : c === ' ' ? '␣' : c === '\0' ? '\\0' : c);

interface Frame {
  pos: number;
  eof: boolean;
  fail: boolean;
  data: string[];
  written: number;
}

// Samples keep lines shorter than 15 bytes. Preserve bytes after each new terminator.
function trace(text: string, mode: number) {
  let frame: Frame = { pos: 0, eof: false, fail: false, data: [], written: 0 };
  const frames = [frame];
  while (!frame.fail) {
    let pos = frame.pos;
    if (mode === 0) while (pos < text.length && /\s/.test(text[pos])) pos++;
    if (pos === text.length) {
      // A failed sentry leaves the target alone. With a good sentry, getline
      // clears its destination even if it immediately encounters EOF.
      const clear = !frame.eof && (mode === 1 || mode === 2);
      const data = clear ? (mode === 1 ? ['\0', ...frame.data.slice(1)] : []) : frame.data;
      frames.push({ pos, eof: true, fail: true, data, written: clear && mode === 1 ? 1 : 0 });
      break;
    }
    const start = pos;
    if (mode === 3) pos++;
    else while (pos < text.length && (mode === 0 ? !/\s/.test(text[pos]) : text[pos] !== '\n')) pos++;
    const eof = pos === text.length && mode !== 3;
    const value = [...text.slice(start, pos)];
    if ((mode === 1 || mode === 2) && !eof) pos++;
    if (mode < 2) value.push('\0');
    const data = mode < 2 ? [...value, ...frame.data.slice(value.length)] : value;
    frame = { pos, eof, fail: false, data, written: value.length };
    frames.push(frame);
  }
  return frames;
}

function TextReader() {
  const [sample, choose] = useState(0);
  const [mode, read] = useState(0);
  const [step, set] = useState(0);
  const text = texts[sample];
  const frames = trace(text, mode);
  const { pos, eof, fail, data, written } = frames[step];
  const previous = frames[Math.max(0, step - 1)].pos;
  const end = data.indexOf('\0');
  const value = data.slice(0, end < 0 ? undefined : end).join('');
  return (
    <>
      <Choices
        label="文件"
        items={['末行无换行', '含空行与尾换行']}
        value={sample}
        onChange={(i) => {
          choose(i);
          set(0);
        }}
      />
      <Choices
        label="读法"
        items={methods}
        value={mode}
        onChange={(i) => {
          read(i);
          set(0);
        }}
      />
      <div className="av-stack">
        <b>
          文件 · 下一读位 {pos} <small>␣ 为空格，\n 为换行</small>
        </b>
        <div className="av-bytes">
          {[...text, 'EOF'].map((c, i) => (
            <span key={i} data-cursor={pos === i} data-write={i >= previous && i < pos}>
              <small>{i}</small>
              {symbol(c)}
            </span>
          ))}
        </div>
        <b>
          {mode < 2
            ? 'buf[16] · 固定首地址 0x1000（示意）'
            : mode === 2
              ? 'string s · 逻辑内容'
              : 'char ch · 单字符'}
        </b>
        <div className="av-bytes">
          {Array.from({ length: mode < 2 ? 16 : Math.max(data.length, 1) }, (_, i) => (
            <span
              key={i}
              data-cursor={end === i}
              data-write={i < written}
              data-old={end >= 0 && i > end && !!data[i]}
            >
              <small>{i}</small>
              {symbol(data[i] ?? '·')}
            </span>
          ))}
        </div>
        <small>
          {
            [
              '跳过前导空白，读到下一处空白就停。',
              '取走换行但不存入数组，空行只写入结束符。',
              '取走换行，内容交给 string 自动管理。',
              '每次取一个字符，空格和换行也算。',
            ][mode]
          }
          {mode < 2 && ' \\0 后可能留有上次的字节，已不属于当前字符串。'}
        </small>
      </div>
      <div className={`av-note ${fail ? 'av-warn' : step ? 'av-ok' : ''}`} role="status">
        <code>
          while ({methods[mode]}) → {!step ? '待判断' : String(!fail)}
        </code>
        <code>
          good={Number(!fail && !eof)}　fail={Number(fail)}　eof={Number(eof)}
        </code>
        <p>
          {!step
            ? '判断的是流状态，buf 的地址始终不变。'
            : fail
              ? '这次没读到内容，fail 置位，循环结束。'
              : `本次读得 ${JSON.stringify(value)}。${eof ? '到达文件末尾，但 fail 仍为 0，循环体照常执行。' : '流转换为 true，进入循环体。'}`}
        </p>
      </div>
      <Steps step={step} set={set} last={frames.length - 1} />
    </>
  );
}

function Binary() {
  const [reading, choose] = useState(0);
  const [index, seek] = useState(1);
  const Arrow = reading ? ArrowLeft : ArrowRight;
  return (
    <>
      <div className="av-grid">
        {['31 38', '12 00 00 00'].map((bytes, i) => (
          <div key={bytes} className="av-stack">
            <b>{i ? '二进制 · 小端 int 18' : '文本 · ASCII “18”'}</b>
            <div className="av-bytes">
              {bytes.split(' ').map((byte, j) => (
                <span key={j} data-write>
                  <small>{i ? `+${j}` : `'${'18'[j]}'`}</small>
                  {byte}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <small>字节以十六进制显示。这里假设 int 占 4 字节，文件以 binary 模式打开。</small>
      <Choices
        label="字节方向"
        items={['write(const char*, N)', 'read(char*, N)']}
        value={reading}
        onChange={choose}
      />
      <div className="av-transfer" aria-live="polite">
        <div className="av-slot" data-lit={!!reading}>
          <small>内存 · x</small>
          <b>{reading ? '写入新值' : '只读来源'}</b>
        </div>
        <Arrow aria-label={reading ? '读入内存' : '写入文件'} />
        <div className="av-slot" data-lit={!reading}>
          <small>文件内容</small>
          <b>{reading ? '读取来源' : '写入字节'}</b>
        </div>
      </div>
      <pre>
        {reading
          ? 'ifs.read(reinterpret_cast<char*>(&x), sizeof x);'
          : 'ofs.write(reinterpret_cast<const char*>(&x), sizeof x);'}
      </pre>
      <p className="av-note">
        {reading
          ? 'read 要改写 x 的存储区，因此目标指针必须允许写入。'
          : 'write 从 x 取字节，const 保护的是内存里的来源对象。'}
      </p>
      <label className="av-stack">
        定位第 {index + 1} 个整数 · index = {index}
        <input type="range" min="0" max="4" value={index} onChange={(e) => seek(+e.target.value)} />
      </label>
      <div className="av-offset">
        {[0, 1, 2, 3, 4].map((i) => (
          <code key={i} data-lit={i === index}>
            {4 * i}–{4 * i + 3}
          </code>
        ))}
      </div>
      <code>ifs.seekg(index * sizeof(int), ios::beg)</code>
      <p role="status">
        从文件起点偏移 {index} × 4 = {index * 4} 字节，下一次读取从第 {index * 4} 号字节开始。
      </p>
    </>
  );
}

const classes = [
  ['ios_base', 260, 28, '<ios>', '格式与打开模式，如 ios_base::binary、ios_base::beg。'],
  ['ios', 260, 98, '<ios>', '管理流状态，提供 good()、fail()、eof() 和布尔转换。'],
  ['istream', 132, 172, '<istream>', '输入流成员有 get、getline、read、seekg，字符数组读行用成员 getline。'],
  ['ostream', 388, 172, '<ostream>', '输出流成员有 put、write、seekp。'],
  ['ifstream', 80, 250, '<fstream>', '文件输入，继承 istream 的读操作，另有 open、is_open、close。'],
  ['iostream', 260, 250, '<istream>', '同时具有输入和输出能力，两条路径共享一个 ios 虚基类子对象。'],
  ['ofstream', 440, 250, '<fstream>', '文件输出，继承 ostream 的写操作，另有 open、is_open、close。'],
  ['fstream', 260, 324, '<fstream>', '继承 iostream，能对同一文件读写。'],
] as const;

function Hierarchy() {
  const [index, set] = useState(5);
  const [name, , , header, detail] = classes[index];
  return (
    <>
      <div className="av-scroll">
        <svg
          className="av-svg av-tree"
          viewBox="0 0 520 354"
          role="group"
          aria-label="从基类到派生类，虚线表示虚继承"
        >
          {[
            [0, 1],
            [1, 2],
            [1, 3],
            [2, 4],
            [2, 5],
            [3, 5],
            [3, 6],
            [5, 7],
          ].map(([a, b]) => {
            const [, x, y] = classes[a],
              [, u, v] = classes[b];
            return (
              <path
                key={`${a}-${b}`}
                d={`M${x} ${y + 22} C${x} ${y + 40} ${u} ${v - 40} ${u} ${v - 22}`}
                stroke={index === a || index === b ? 'var(--accent)' : 'var(--muted)'}
                strokeWidth="2"
                strokeDasharray={a === 1 ? '5 4' : undefined}
                fill="none"
              />
            );
          })}
          {classes.map(([label, x, y], i) => (
            <g
              key={label}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={i === index}
              transform={`translate(${x} ${y})`}
              onClick={() => set(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  set(i);
                }
              }}
            >
              <rect x="-65" y="-22" width="130" height="44" rx="8" />
              <text y="5">{label}</text>
            </g>
          ))}
        </svg>
      </div>
      <small>从上往下读，虚线表示虚继承。图中采用 char 版本的类型名。</small>
      <div className="av-note" role="status">
        <code>
          {name} · {header}
        </code>
        {detail}
      </div>
      <p>
        <code>&lt;iostream&gt;</code> 提供 cin、cout 等标准流对象。<code>&lt;fstream&gt;</code>{' '}
        提供文件流。接收 string 的非成员 <code>std::getline(ifs, s)</code> 声明在 <code>&lt;string&gt;</code>
        。
      </p>
    </>
  );
}

export function FileStreamByteViz({ className = '' }: VizProps) {
  const [tab, show] = useState(0);
  return (
    <div className={`av ${className}`}>
      <Choices
        tabs
        label="文件流"
        items={['文本四读法', '二进制与 seekg', '流类与头文件']}
        value={tab}
        onChange={show}
      />
      {[<TextReader />, <Binary />, <Hierarchy />][tab]}
    </div>
  );
}
