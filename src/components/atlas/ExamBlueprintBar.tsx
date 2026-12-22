import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import type { AtlasAccentToken, ExamCodeRoleGroup, ExamRubricPart } from './vizTypes';

interface Props {
  parts: readonly ExamRubricPart[];
  activePartId?: string;
  onSelectPart?: (partId: string) => void;
}

const CIRCLED_NUM = {
  1: '①',
  2: '②',
  3: '③',
} as const;

type HighlightKind = 'role' | 'param' | 'comment';

interface SpanMatch {
  start: number;
  end: number;
  kind: HighlightKind;
  accent?: AtlasAccentToken;
}

function accentVarClass(accent: AtlasAccentToken): string {
  return `av-bp-accent-${accent}`;
}

function findNonOverlappingSpans(
  line: string,
  roleGroup: ExamCodeRoleGroup | undefined,
  paramTokens: readonly string[],
): SpanMatch[] {
  const candidates: SpanMatch[] = [];

  if (roleGroup) {
    for (const token of roleGroup.keyTokens) {
      if (!token) continue;
      let idx = line.indexOf(token);
      while (idx !== -1) {
        candidates.push({
          start: idx,
          end: idx + token.length,
          kind: 'role',
          accent: roleGroup.accent,
        });
        idx = line.indexOf(token, idx + token.length);
      }
    }
  }

  for (const token of paramTokens) {
    if (!token) continue;
    let idx = line.indexOf(token);
    while (idx !== -1) {
      candidates.push({
        start: idx,
        end: idx + token.length,
        kind: 'param',
        accent: 'amber',
      });
      idx = line.indexOf(token, idx + token.length);
    }
  }

  const cmtIdx = line.indexOf('//');
  if (cmtIdx !== -1) {
    candidates.push({
      start: cmtIdx,
      end: line.length,
      kind: 'comment',
    });
  }

  // Prefer longest match first; on ties prefer explicit role/param over comment so key phrases in comments stand out
  const priority = (k: HighlightKind) => (k === 'comment' ? 0 : k === 'param' ? 1 : 2);
  candidates.sort((a, b) => {
    const aIsCmt = a.kind === 'comment';
    const bIsCmt = b.kind === 'comment';
    if (aIsCmt !== bIsCmt) return aIsCmt ? 1 : -1;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    const pDiff = priority(b.kind) - priority(a.kind);
    if (pDiff !== 0) return pDiff;
    return a.start - b.start;
  });

  const accepted: SpanMatch[] = [];
  for (const cand of candidates) {
    if (cand.kind === 'comment') continue;
    const overlaps = accepted.some((x) => cand.start < x.end && cand.end > x.start);
    if (!overlaps) accepted.push(cand);
  }

  // Fill uncovered portions of trailing comments as muted comment spans
  if (cmtIdx !== -1) {
    const cmtEnd = line.length;
    const inCmt = accepted
      .filter((x) => x.end > cmtIdx && x.start < cmtEnd)
      .sort((a, b) => a.start - b.start);
    let cursor = cmtIdx;
    for (const span of inCmt) {
      if (span.start > cursor) {
        accepted.push({ start: cursor, end: span.start, kind: 'comment' });
      }
      cursor = Math.max(cursor, span.end);
    }
    if (cursor < cmtEnd) {
      accepted.push({ start: cursor, end: cmtEnd, kind: 'comment' });
    }
  }

  accepted.sort((a, b) => a.start - b.start);
  return accepted;
}

function renderColoredLine(
  line: string,
  lineIdx: number,
  roleGroup: ExamCodeRoleGroup | undefined,
  paramTokens: readonly string[],
): ReactNode {
  if (!line.length) return ' ';
  const spans = findNonOverlappingSpans(line, roleGroup, paramTokens);
  if (!spans.length) return line;

  const out: ReactNode[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      out.push(line.slice(cursor, span.start));
    }
    const text = line.slice(span.start, span.end);
    if (span.kind === 'role' && span.accent) {
      out.push(
        <span key={`${lineIdx}-${span.start}`} className={`av-bp-tok av-bp-tok-role ${accentVarClass(span.accent)}`}>
          {text}
        </span>,
      );
    } else if (span.kind === 'param') {
      out.push(
        <span key={`${lineIdx}-${span.start}`} className="av-bp-tok av-bp-tok-param">
          {text}
        </span>,
      );
    } else {
      out.push(
        <span key={`${lineIdx}-${span.start}`} className="av-bp-tok-cmt">
          {text}
        </span>,
      );
    }
    cursor = span.end;
  }
  if (cursor < line.length) {
    out.push(line.slice(cursor));
  }
  return out;
}

export function ExamBlueprintBar({ parts, activePartId, onSelectPart }: Props) {
  const [id, setId] = useState<string>();
  const [pinnedPoint, setPinnedPoint] = useState<number | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const ordered = useMemo(() => [...parts].sort((a, b) => a.order - b.order), [parts]);
  const current = ordered.find((p) => p.id === (activePartId ?? id)) ?? ordered[0];
  const focusedPoint = hoveredPoint ?? pinnedPoint;

  useEffect(() => {
    setPinnedPoint(null);
    setHoveredPoint(null);
    setCopied(false);
  }, [current?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!current) return null;

  const groups = current.codeGroups ?? [];
  const paramTokens = current.paramTokens ?? [];
  const groupByPoint = new Map<number, ExamCodeRoleGroup>(groups.map((g) => [g.pointIndex, g]));
  const groupByLine = new Map<number, ExamCodeRoleGroup>();
  const firstLineOfGroup = new Set<number>();

  for (const group of groups) {
    const sortedLines = [...group.lines].sort((a, b) => a - b);
    sortedLines.forEach((ln, idx) => {
      groupByLine.set(ln, group);
      if (idx === 0 || sortedLines[idx - 1] !== ln - 1) {
        firstLineOfGroup.add(ln);
      }
    });
  }

  const lines = current.skeletonCode.split('\n');
  const hasParamHighlight = paramTokens.length > 0;

  const togglePin = (pointIndex: number) => {
    setPinnedPoint((prev) => (prev === pointIndex ? null : pointIndex));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(current.skeletonCode);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1600);
    } catch {
      setCopied(false);
    }
  };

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
              setId(p.id);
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

          <ol className="av-bp-points" aria-label="采分点与代码颜色对照">
            {current.scoringPoints.map((text, idx) => {
              const pointNum = idx + 1;
              const group = groupByPoint.get(pointNum);
              const isPinned = pinnedPoint === pointNum;
              const isDimmed = focusedPoint !== null && focusedPoint !== pointNum;

              if (!group) {
                return <li key={idx}>{text}</li>;
              }

              return (
                <li
                  key={idx}
                  className={`av-bp-point-item ${accentVarClass(group.accent)}${isPinned ? ' is-active' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                >
                  <button
                    type="button"
                    className="av-bp-point-btn"
                    aria-pressed={isPinned}
                    onClick={() => togglePin(pointNum)}
                    onMouseEnter={() => setHoveredPoint(pointNum)}
                    onMouseLeave={() => setHoveredPoint(null)}
                    onFocus={() => setHoveredPoint(pointNum)}
                    onBlur={() => setHoveredPoint(null)}
                  >
                    <span className="av-bp-point-num" aria-hidden="true">
                      {CIRCLED_NUM[group.pointIndex]}
                    </span>
                    <span className="av-bp-point-body">
                      <span className="av-bp-point-tag">{group.label}</span>
                      <span className="av-bp-point-text">{text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="av-note av-warn">
            <b>教师提示　</b>
            {current.practicalTip}
          </p>

          <div className="av-bp-code" data-focus-active={focusedPoint !== null ? 'true' : 'false'}>
            <div className="av-bp-legend">
              <div className="av-bp-legend-items" role="group" aria-label="按采分角色聚焦代码行">
                {groups.length > 0 && (
                  <button
                    type="button"
                    className={`av-bp-pill${pinnedPoint === null ? ' is-active' : ''}`}
                    aria-pressed={pinnedPoint === null}
                    onClick={() => setPinnedPoint(null)}
                  >
                    全部
                  </button>
                )}
                {groups.map((group) => (
                  <button
                    type="button"
                    key={group.pointIndex}
                    className={`av-bp-pill ${accentVarClass(group.accent)}${pinnedPoint === group.pointIndex ? ' is-active' : ''}`}
                    aria-pressed={pinnedPoint === group.pointIndex}
                    onClick={() => togglePin(group.pointIndex)}
                    onMouseEnter={() => setHoveredPoint(group.pointIndex)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <span className="av-bp-dot" aria-hidden="true" />
                    <span>{CIRCLED_NUM[group.pointIndex]} {group.label}</span>
                  </button>
                ))}
                {hasParamHighlight && (
                  <span className="av-bp-param-key" aria-label="琥珀色标记工程参数或常量">
                    <span className="av-bp-diamond" aria-hidden="true" />
                    工程参数 / 常量
                  </span>
                )}
              </div>

              <button
                type="button"
                className={`av-bp-copy${copied ? ' is-copied' : ''}`}
                onClick={handleCopy}
                aria-label="复制核心代码骨架"
              >
                {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                <span>{copied ? '已复制' : '复制'}</span>
              </button>
            </div>

            <div className="av-bp-scroll">
              <pre className="av-bp-pre">
                <code>
                  {lines.map((line, idx) => {
                    const lineNum = idx + 1;
                    const group = groupByLine.get(lineNum);
                    const isFirst = firstLineOfGroup.has(lineNum);
                    const isLit = group && focusedPoint === group.pointIndex;
                    const isDim = focusedPoint !== null && (!group || focusedPoint !== group.pointIndex);
                    const rowClass = [
                      'av-bp-line',
                      group ? `has-role ${accentVarClass(group.accent)}` : 'is-neutral',
                      isLit ? 'is-focused' : '',
                      isDim ? 'is-dimmed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <span key={lineNum} className={rowClass} data-line={lineNum}>
                        <span className="av-bp-ln" aria-hidden="true">
                          {lineNum}
                        </span>
                        <span className="av-bp-src">
                          {renderColoredLine(line, idx, group, paramTokens)}
                        </span>
                        {group && isFirst && (
                          <span className={`av-bp-badge ${accentVarClass(group.accent)}`} aria-hidden="true">
                            {CIRCLED_NUM[group.pointIndex]} {group.label}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
