import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import { EXAM_CODE_SYMBOLS } from '../../data/atlasCodeSymbols';
import type {
  AtlasAccentToken,
  ExamCodeRoleGroup,
  ExamCodeSymbolInfo,
  ExamRubricPart,
  ExamSymbolKind,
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

const SYMBOL_KIND_LABEL: Record<ExamSymbolKind, string> = {
  function: '函数',
  type: '类 / 结构体',
  object: '对象 / 变量',
  member: '成员 / 字段',
  const: '常量 / 模式',
};

type HighlightKind = 'role' | 'param' | 'symbol' | 'comment';

interface SpanMatch {
  start: number;
  end: number;
  kind: HighlightKind;
  accent?: AtlasAccentToken;
  symbol?: ExamCodeSymbolInfo;
}

interface ActivePopover {
  symbol: ExamCodeSymbolInfo;
  anchorEl: HTMLElement;
  pinned: boolean;
}

function accentVarClass(accent: AtlasAccentToken): string {
  return `av-bp-accent-${accent}`;
}

function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z0-9_]/.test(ch);
}

function matchesWithBoundary(line: string, idx: number, token: string): boolean {
  const startNeedsBoundary = isWordChar(token[0]);
  const endNeedsBoundary = isWordChar(token[token.length - 1]);
  if (startNeedsBoundary && isWordChar(line[idx - 1])) return false;
  if (endNeedsBoundary && isWordChar(line[idx + token.length])) return false;
  return true;
}

function findApplicableSymbols(partId: string): Map<string, ExamCodeSymbolInfo> {
  const map = new Map<string, ExamCodeSymbolInfo>();
  for (const sym of EXAM_CODE_SYMBOLS) {
    if (sym.partIds && !sym.partIds.includes(partId)) continue;
    const existing = map.get(sym.token);
    if (!existing) {
      map.set(sym.token, sym);
    } else if (!existing.partIds && sym.partIds) {
      map.set(sym.token, sym);
    }
  }
  return map;
}

function isInsideStringLiteral(line: string, index: number): boolean {
  let quote: string | null = null;
  for (let i = 0; i < index; i++) {
    const ch = line[i];
    if (ch === '\\' && quote) {
      i++;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    }
  }
  return quote !== null;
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

  // Prefer longest match first; on ties: role > param > symbol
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
  const [popover, setPopover] = useState<ActivePopover | null>(null);
  const [popPos, setPopPos] = useState<{ top: number; left: number; place: 'above' | 'below' } | null>(null);

  const copyTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const ordered = useMemo(() => [...parts].sort((a, b) => a.order - b.order), [parts]);
  const current = ordered.find((p) => p.id === (activePartId ?? id)) ?? ordered[0];
  const focusedPoint = hoveredPoint ?? pinnedPoint;

  const symbolMap = useMemo(
    () => (current ? findApplicableSymbols(current.id) : new Map<string, ExamCodeSymbolInfo>()),
    [current],
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClosePopover = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setPopover((prev) => (prev?.pinned ? prev : null));
      closeTimerRef.current = null;
    }, 140);
  }, [clearCloseTimer]);

  const closePopoverNow = useCallback(() => {
    clearCloseTimer();
    setPopover(null);
  }, [clearCloseTimer]);

  useEffect(() => {
    setPinnedPoint(null);
    setHoveredPoint(null);
    setCopied(false);
    closePopoverNow();
  }, [current?.id, closePopoverNow]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  // Dismiss popover on Escape, outside pointerdown, or scroll/resize
  useEffect(() => {
    if (!popover) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const anchor = popover.anchorEl;
        closePopoverNow();
        anchor?.focus?.();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (popover.anchorEl.contains(target)) return;
      closePopoverNow();
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === 'scroll' && popoverRef.current?.contains(e.target as Node)) return;
      closePopoverNow();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [popover, closePopoverNow]);

  // Viewport-clamped smart placement (prefers staying clear of sticky topbar/TOC)
  const updatePopoverPosition = useCallback(() => {
    if (!popover || !popoverRef.current) return;
    const anchorRect = popover.anchorEl.getBoundingClientRect();
    const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 8;

    const topObstacleEl = document.querySelector('.atlas-toc') ?? document.querySelector('.topbar');
    const obstacleBottom = topObstacleEl ? Math.max(margin, topObstacleEl.getBoundingClientRect().bottom + 8) : margin + 52;

    const width = Math.min(popoverRef.current.offsetWidth || 360, vw - margin * 2);
    const height = popoverRef.current.offsetHeight || 180;

    let place: 'above' | 'below' = 'below';
    let top = anchorRect.bottom + gap;
    if (top + height > vh - margin) {
      const aboveTop = anchorRect.top - height - gap;
      if (aboveTop >= obstacleBottom || anchorRect.top - obstacleBottom > vh - anchorRect.bottom) {
        place = 'above';
        top = Math.max(margin, aboveTop);
      } else {
        top = Math.max(margin, vh - height - margin);
      }
    }

    const centeredLeft = anchorRect.left + anchorRect.width / 2 - width / 2;
    const left = Math.max(margin, Math.min(vw - width - margin, centeredLeft));

    setPopPos({ top: Math.round(top), left: Math.round(left), place });
  }, [popover]);

  useLayoutEffect(() => {
    if (!popover) {
      setPopPos(null);
      return;
    }
    updatePopoverPosition();
  }, [popover, updatePopoverPosition]);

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

  const handleSymHover = (symbol: ExamCodeSymbolInfo, el: HTMLElement) => {
    clearCloseTimer();
    setPopover((prev) => {
      if (prev?.pinned && prev.symbol.id !== symbol.id) return prev;
      if (prev?.pinned && prev.anchorEl === el) return prev;
      return { symbol, anchorEl: el, pinned: false };
    });
  };

  const handleSymClick = (symbol: ExamCodeSymbolInfo, el: HTMLElement) => {
    clearCloseTimer();
    setPopover((prev) => {
      if (prev?.pinned && prev.anchorEl === el && prev.symbol.id === symbol.id) {
        return null;
      }
      return { symbol, anchorEl: el, pinned: true };
    });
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
            onMouseEnter={(e) => handleSymHover(span.symbol!, e.currentTarget)}
            onMouseLeave={scheduleClosePopover}
            onClick={(e) => {
              e.stopPropagation();
              handleSymClick(span.symbol!, e.currentTarget);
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

      {popover &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={`${popover.symbol.token} 符号说明`}
            className={`av-qi-popover av-bp-accent-${popover.symbol.accent}${popover.pinned ? ' is-pinned' : ''}`}
            data-place={popPos?.place ?? 'above'}
            style={{
              top: popPos?.top ?? -9999,
              left: popPos?.left ?? -9999,
              visibility: popPos ? 'visible' : 'hidden',
            }}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClosePopover}
          >
            <div className="av-qi-head">
              <div className="av-qi-head-meta">
                <span className="av-qi-kind">{SYMBOL_KIND_LABEL[popover.symbol.kind]}</span>
                <span className="av-qi-owner">{popover.symbol.owner}</span>
              </div>
              {popover.pinned && (
                <button
                  type="button"
                  className="av-qi-close"
                  aria-label="关闭符号提示"
                  onClick={closePopoverNow}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="av-qi-sig">{popover.symbol.signature}</div>
            <p className="av-qi-summary">{popover.symbol.summary}</p>

            {popover.symbol.details && popover.symbol.details.length > 0 && (
              <dl className="av-qi-details">
                {popover.symbol.details.map((d) => (
                  <div key={d.name} className="av-qi-detail-row">
                    <dt>
                      <span className="av-qi-param-name">{d.name}</span>
                      <span className="av-qi-param-type">{d.type}</span>
                    </dt>
                    <dd>{d.note}</dd>
                  </div>
                ))}
              </dl>
            )}

            {(popover.symbol.examTip || (popover.symbol.refItemId && onJumpToRef)) && (
              <div className="av-qi-foot">
                {popover.symbol.examTip && (
                  <p className="av-qi-tip">
                    <strong>考场提示：</strong>
                    {popover.symbol.examTip}
                  </p>
                )}
                {popover.symbol.refItemId && onJumpToRef && (
                  <button
                    type="button"
                    className="av-qi-jump"
                    onClick={() => {
                      const target = popover.symbol.refItemId!;
                      closePopoverNow();
                      onJumpToRef(target);
                    }}
                  >
                    查看 05 速查 <ArrowRight size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
