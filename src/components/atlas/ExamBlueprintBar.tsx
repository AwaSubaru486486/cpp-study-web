import { useState } from 'react';
import type { ExamRubricPart } from './vizTypes';

interface Props {
  parts: readonly ExamRubricPart[];
  activePartId?: string;
  onSelectPart?: (partId: string) => void;
}

export function ExamBlueprintBar({ parts, activePartId, onSelectPart }: Props) {
  const [id, set] = useState<string>();
  const ordered = [...parts].sort((a, b) => a.order - b.order);
  const current = ordered.find((p) => p.id === (activePartId ?? id)) ?? ordered[0];
  if (!current) return null;
  return (
    <div className="av">
      <div
        className="av-score"
        role="group"
        aria-label={`综合题共 ${parts.reduce((n, p) => n + p.points, 0)} 分`}
        style={{ gridTemplateColumns: ordered.map((p) => `minmax(0, ${p.points}fr)`).join(' ') }}
      >
        {ordered.map((p) => (
          <button
            type="button"
            key={p.id}
            aria-pressed={p === current}
            onClick={() => {
              set(p.id);
              onSelectPart?.(p.id);
            }}
          >
            <strong>{p.points} 分</strong>
            {p.label}
          </button>
        ))}
      </div>
      <div className="av-detail-shell" aria-live="polite">
        <div key={current.id} className="av-stack av-fade-in">
          <h3>
            {current.label} · {current.points} 分
          </h3>
          <p>{current.summary}</p>
          <ol>
            {current.scoringPoints.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="av-note av-warn">
            <b>教师提示　</b>
            {current.practicalTip}
          </p>
          <pre>
            <code>{current.skeletonCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
