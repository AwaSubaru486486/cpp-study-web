import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

export type VizProps = { className?: string };

// Shared controls use native buttons so wrapped rows retain normal tab order.
export function Choices({
  label,
  items,
  value,
  onChange,
  tabs = false,
}: {
  label: string;
  items: readonly string[];
  value: number;
  onChange: (i: number) => void;
  tabs?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={tabs ? 'av-tabs' : 'av-row'}>
      {!tabs && <span className="av-label">{label}</span>}
      {items.map((item, i) => (
        <button key={item} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}

export function Steps({
  step,
  last,
  set,
  blocked = false,
}: {
  step: number;
  last: number;
  set: (n: number) => void;
  blocked?: boolean;
}) {
  return (
    <div className="av-row av-steps">
      <button type="button" disabled={!step} onClick={() => set(step - 1)}>
        <ChevronLeft />
        上一步
      </button>
      <span>
        {step + 1} / {last + 1}
      </span>
      <button
        type="button"
        className="av-next"
        disabled={blocked || step >= last}
        onClick={() => set(step + 1)}
      >
        下一步
        <ChevronRight />
      </button>
      <button type="button" disabled={!step} onClick={() => set(0)}>
        <RotateCcw />
        重置
      </button>
    </div>
  );
}

const ops = ['+', '-', '*', '?'];

export function CallbackFlowViz({ className = '' }: VizProps) {
  const [op, choose] = useState(0);
  const [values, edit] = useState(['7', '3']);
  const [step, set] = useState(0);
  const [a, b] = values.map(Number);
  const valid = values.every((v) => v !== '' && Number.isInteger(+v) && Math.abs(+v) <= 9999);
  const target = ['add', 'sub', 'mul'][op];
  const address = ['0x401200', '0x401230', '0x401260', 'nullptr'][op];
  const result = [a + b, a - b, a * b, 0][op];
  return (
    <div className={`av ${className}`}>
      <div className="av-row">
        <Choices
          label="运算符"
          items={ops}
          value={op}
          onChange={(i) => {
            choose(i);
            set(0);
          }}
        />
        {values.map((v, i) => (
          <label key={i}>
            {i ? 'b' : 'a'}{' '}
            <input
              type="number"
              min="-9999"
              max="9999"
              value={v}
              onChange={(e) => {
                edit(values.map((n, j) => (i === j ? e.target.value : n)));
                set(0);
              }}
            />
          </label>
        ))}
      </div>
      <div className="av-flow" aria-live="polite">
        {['evaluate(op, a, b)', 'select(op)', 'fp ? compute(fp, a, b) : 0'].map((line, i) => (
          <div key={line} data-lit={step === i} className="av-slot">
            <small>
              0{i + 1} · {['接收参数', '返回函数地址', '检查后调用'][i]}
            </small>
            <code>{line}</code>
            <strong>
              {
                [
                  valid ? `'${ops[op]}', ${a}, ${b}` : '等待输入',
                  step ? `fp = ${address}` : '尚未选址',
                  step === 2 ? `return ${result}` : '尚未执行',
                ][i]
              }
            </strong>
          </div>
        ))}
      </div>
      <p role="status" className={`av-note ${!valid || (!target && step) ? 'av-warn' : ''}`}>
        {!valid
          ? '请输入 −9999 至 9999 的整数。'
          : !step
            ? '换运算符或输入数字会自动重置。下一步先看 fp 里存了什么。'
            : !target
              ? step === 1
                ? '没有匹配的函数，select 返回 nullptr。'
                : 'fp 为空，跳过 compute，直接返回 0。'
              : step === 1
                ? `fp 保存 &${target}（示意地址）。此时两个数还没有参与计算。`
                : `compute 通过 fp(a, b) 调用 ${target}(${a}, ${b})，得到 ${result}。`}
      </p>
      <Steps step={step} last={2} set={set} blocked={!valid} />
    </div>
  );
}
