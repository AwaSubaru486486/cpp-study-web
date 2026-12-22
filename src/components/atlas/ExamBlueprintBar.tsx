import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { EXAM_CODE_SYMBOLS } from '../../data/atlasCodeSymbols';
import {
  QuickInfoPopover,
  findSymbolsForScope,
  isInsideStringLiteral,
  matchesWithBoundary,
  useQuickInfoPopover,
} from './QuickInfoPopover';
import type {
  AtlasAccentToken,
  ExamCodeRoleGroup,
  ExamCodeSymbolInfo,
  ExamRubricPart,
} from './vizTypes';

interface Props {
  parts: readonly ExamRubricPart[];
  activePartId?: string;
  onSelectPart?: (partId: string) => void;
  onJumpToRef?: (refItemId: string) => void;
}

const CIRCLED_NUM = {
  1: '①',
  2: '②',
  3: '③',
} as const;

type HighlightKind = 'role' | 'param' | 'symbol' | 'comment';

interface SpanMatch {
  start: number;
  end: number;
  kind: HighlightKind;
  accent?: AtlasAccentToken;
  symbol?: ExamCodeSymbolInfo;
}

function accentVarClass(accent: AtlasAccentToken): string {
  return `av-bp-accent-${accent}`;
}

function findNonOverlappingSpans(
  line: string,
  roleGroup: ExamCodeRoleGroup | undefined,
  paramTokens: readonly string[],
  symbolMap: ReadonlyMap<string, ExamCodeSymbolInfo>,
): SpanMatch[] {
  const candidates: SpanMatch[] = [];
  const cmtIdx = line.indexOf('//');

  if (roleGroup) {
    for (const token of roleGroup.keyTokens) {
      if (!token) continue;
      let idx = line.indexOf(token);
      while (idx !== -1) {
        if (matchesWithBoundary(line, idx, token)) {
          candidates.push({
            start: idx,
            end: idx + token.length,
            kind: 'role',
            accent: roleGroup.accent,
            symbol: symbolMap.get(token),
          });
        }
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
        symbol: symbolMap.get(token),
      });
      idx = line.indexOf(token, idx + token.length);
    }
  }

  for (const [token, symbol] of symbolMap) {
    if (!token) continue;
    let idx = line.indexOf(token);
    while (idx !== -1) {
      const inComment = cmtIdx !== -1 && idx >= cmtIdx;
      if (!inComment && matchesWithBoundary(line, idx, token) && !isInsideStringLiteral(line, idx)) {
        candidates.push({
          start: idx,
          end: idx + token.length,
          kind: 'symbol',
          accent: symbol.accent,
          symbol,
        });
      }
      idx = line.indexOf(token, idx + token.length);
    }
  }

  const priority = (k: HighlightKind) => (k === 'role' ? 3 : k === 'param' ? 2 : k === 'symbol' ? 1 : 0);
  candidates.sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    const pDiff = priority(b.kind) - priority(a.kind);
    if (pDiff !== 0) return pDiff;
    return a.start - b.start;
  });

  const accepted: SpanMatch[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some((x) => cand.start < x.end && cand.end > x.start);
    if (!overlaps) accepted.push(cand);
  }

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

export function ExamBlueprintBar({ parts, activePartId, onSelectPart, onJumpToRef }: Props) {
  const [id, setId] = useState<string>();
  const [pinnedPoint, setPinnedPoint] = useState<number | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const {
    popover,
    clearCloseTimer,
    scheduleClose,
    closeNow,
    handleHover,
    handleClick,
  } = useQuickInfoPopover();

  const ordered = useMemo(() => [...parts].sort((a, b) => a.order - b.order), [parts]);
  const current = ordered.find((p) => p.id === (activePartId ?? id)) ?? ordered[0];
  const focusedPoint = hoveredPoint ?? pinnedPoint;

  const symbolMap = useMemo(
    () => (current ? findSymbolsForScope(current.id, EXAM_CODE_SYMBOLS) : new Map<string, ExamCodeSymbolInfo>()),
    [current],
  );

  useEffect(() => {
    setPinnedPoint(null);
    setHoveredPoint(null);
    setCopied(false);
    closeNow();
  }, [current?.id, closeNow]);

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

  const renderLine = (line: string, lineIdx: number, roleGroup: ExamCodeRoleGroup | undefined): ReactNode => {
    if (!line.length) return ' ';
    const spans = findNonOverlappingSpans(line, roleGroup, paramTokens, symbolMap);
    if (!spans.length) return line;

    const out: ReactNode[] = [];
    let cursor = 0;
    for (const span of spans) {
      if (span.start > cursor) {
        out.push(line.slice(cursor, span.start));
      }
      const text = line.slice(span.start, span.end);
      const isSymActive = popover?.symbol.id === span.symbol?.id;

      if (span.symbol) {
        const classes = ['av-bp-sym'];
        if (span.kind === 'role' && span.accent) {
          classes.push('av-bp-tok', 'av-bp-tok-role', accentVarClass(span.accent));
        } else if (span.kind === 'param') {
          classes.push('av-bp-tok', 'av-bp-tok-param');
        } else {
          classes.push('av-bp-sym-plain', accentVarClass(span.symbol.accent));
        }
        if (isSymActive) classes.push('is-sym-active');

        out.push(
          <button
            key={`${lineIdx}-${span.start}`}
            type="button"
            className={classes.join(' ')}
            aria-haspopup="dialog"
            aria-expanded={isSymActive && popover?.pinned ? true : undefined}
            onMouseEnter={(e) => handleHover(span.symbol!, e.currentTarget)}
            onMouseLeave={scheduleClose}
            onClick={(e) => {
              e.stopPropagation();
              handleClick(span.symbol!, e.currentTarget);
            }}
          >
            {text}
          </button>,
        );
      } else if (span.kind === 'role' && span.accent) {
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

              <div className="av-bp-actions">
                <span className="av-bp-hint">悬停或点击虚线标识查看参数与归属</span>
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
                          {renderLine(line, idx, group)}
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

      <QuickInfoPopover
        popover={popover}
        onMouseEnter={clearCloseTimer}
        onMouseLeave={scheduleClose}
        onClose={closeNow}
        onJumpToRef={onJumpToRef}
      />
    </div>
  );
}
