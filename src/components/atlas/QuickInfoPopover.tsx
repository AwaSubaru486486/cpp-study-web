import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import type { ExamCodeSymbolInfo, ExamSymbolKind } from './vizTypes';

export const SYMBOL_KIND_LABEL: Record<ExamSymbolKind, string> = {
  function: '函数',
  type: '类 / 结构体',
  object: '对象 / 变量',
  member: '成员 / 字段',
  const: '常量 / 模式',
};

export interface ActiveQuickInfo {
  symbol: ExamCodeSymbolInfo;
  anchorEl: HTMLElement;
  pinned: boolean;
}

export function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z0-9_]/.test(ch);
}

export function matchesWithBoundary(line: string, idx: number, token: string): boolean {
  const startNeedsBoundary = isWordChar(token[0]);
  const endNeedsBoundary = isWordChar(token[token.length - 1]);
  if (startNeedsBoundary && isWordChar(line[idx - 1])) return false;
  if (endNeedsBoundary && isWordChar(line[idx + token.length])) return false;
  return true;
}

export function isInsideStringLiteral(line: string, index: number): boolean {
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

export function findSymbolsForScope(
  scopeId: string,
  symbols: readonly ExamCodeSymbolInfo[],
): Map<string, ExamCodeSymbolInfo> {
  const map = new Map<string, ExamCodeSymbolInfo>();
  for (const sym of symbols) {
    if (sym.partIds && !sym.partIds.includes(scopeId)) continue;
    const existing = map.get(sym.token);
    if (!existing) {
      map.set(sym.token, sym);
    } else if (!existing.partIds && sym.partIds) {
      map.set(sym.token, sym);
    }
  }
  return map;
}

export function useQuickInfoPopover() {
  const [popover, setPopover] = useState<ActiveQuickInfo | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setPopover((prev) => (prev?.pinned ? prev : null));
      closeTimerRef.current = null;
    }, 140);
  }, [clearCloseTimer]);

  const closeNow = useCallback(() => {
    clearCloseTimer();
    setPopover(null);
  }, [clearCloseTimer]);

  const handleHover = useCallback(
    (symbol: ExamCodeSymbolInfo, el: HTMLElement) => {
      clearCloseTimer();
      setPopover((prev) => {
        if (prev?.pinned && prev.symbol.id !== symbol.id) return prev;
        if (prev?.pinned && prev.anchorEl === el) return prev;
        return { symbol, anchorEl: el, pinned: false };
      });
    },
    [clearCloseTimer],
  );

  const handleClick = useCallback(
    (symbol: ExamCodeSymbolInfo, el: HTMLElement) => {
      clearCloseTimer();
      setPopover((prev) => {
        if (prev?.pinned && prev.anchorEl === el && prev.symbol.id === symbol.id) {
          return null;
        }
        return { symbol, anchorEl: el, pinned: true };
      });
    },
    [clearCloseTimer],
  );

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  return {
    popover,
    clearCloseTimer,
    scheduleClose,
    closeNow,
    handleHover,
    handleClick,
  };
}

interface QuickInfoPopoverProps {
  popover: ActiveQuickInfo | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
  onJumpToRef?: (refItemId: string) => void;
}

export function QuickInfoPopover({
  popover,
  onMouseEnter,
  onMouseLeave,
  onClose,
  onJumpToRef,
}: QuickInfoPopoverProps) {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [popPos, setPopPos] = useState<{ top: number; left: number; place: 'above' | 'below' } | null>(null);

  useEffect(() => {
    if (!popover) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const anchor = popover.anchorEl;
        onClose();
        anchor?.focus?.();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (popover.anchorEl.contains(target)) return;
      onClose();
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === 'scroll' && popoverRef.current?.contains(e.target as Node)) return;
      onClose();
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
  }, [popover, onClose]);

  // Exact offsetWidth/offsetHeight measurement avoids animation scale(0.985) drift on narrow screens
  const updatePosition = useCallback(() => {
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
    updatePosition();
  }, [popover, updatePosition]);

  if (!popover || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`${popover.symbol.token} 符号说明`}
      className={`av-qi-popover av-bp-accent-${popover.symbol.accent}${popover.pinned ? ' is-pinned' : ''}`}
      data-place={popPos?.place ?? 'below'}
      style={{
        top: popPos?.top ?? -9999,
        left: popPos?.left ?? -9999,
        visibility: popPos ? 'visible' : 'hidden',
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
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
            onClick={onClose}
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
                onClose();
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
  );
}
