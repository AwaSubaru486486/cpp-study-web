import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { EXAM_CODE_SYMBOLS } from '../../data/atlasCodeSymbols';
import {
  QuickInfoPopover,
  findSymbolsForScope,
  isInsideStringLiteral,
  matchesWithBoundary,
  useQuickInfoPopover,
} from './QuickInfoPopover';
import type { ExamCodeSymbolInfo } from './vizTypes';

interface InteractiveWorkflowCodeProps {
  scopeId: string;
  code: string;
  language: 'cpp' | 'sql';
  title: string;
  onJumpToRef?: (refItemId: string) => void;
}

const CPP_KEYWORDS = new Set([
  'class', 'struct', 'public', 'private', 'protected', 'virtual', 'override',
  'const', 'static', 'extern', 'inline', 'friend', 'template', 'typename',
  'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'default', 'break',
  'continue', 'new', 'delete', 'nullptr', 'NULL', 'true', 'false', 'this',
  'using', 'namespace', 'typedef', 'operator', 'sizeof', 'static_cast', 'reinterpret_cast',
]);

const CPP_TYPES = new Set([
  'int', 'double', 'float', 'char', 'bool', 'void', 'long', 'unsigned',
  'string', 'size_t', 'ostream', 'istream', 'ifstream', 'ofstream', 'fstream',
  'mutex', 'lock_guard', 'unique_lock', 'condition_variable', 'thread',
  'vector', 'queue', 'function', 'SOCKET', 'sockaddr_in', 'sockaddr',
  'HWND', 'UINT', 'WPARAM', 'LPARAM', 'DWORD', 'POINT', 'MSG', 'BOOL', 'LRESULT', 'WSADATA',
]);

const SQL_KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'LIKE', 'AS',
  'ORDER', 'BY', 'ASC', 'DESC', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
  'DELETE', 'CREATE', 'ALTER', 'DROP', 'TABLE', 'DATABASE', 'INDEX', 'TOP',
  'PRIMARY', 'KEY', 'NULL', 'GROUP', 'INTEGER', 'TEXT', 'REAL',
]);

const TOKEN_RE =
  /(\/\/.*$|--.*$|\b#\w+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?[fF]?\b|\b[A-Za-z_]\w*\b)/gm;

interface SymRange {
  start: number;
  end: number;
  symbol: ExamCodeSymbolInfo;
}

function findCommentIndex(line: string, language: 'cpp' | 'sql'): number {
  const marker = language === 'sql' ? '--' : '//';
  let idx = line.indexOf(marker);
  while (idx !== -1) {
    if (!isInsideStringLiteral(line, idx)) return idx;
    idx = line.indexOf(marker, idx + marker.length);
  }
  return -1;
}

function findSymbolRanges(
  line: string,
  language: 'cpp' | 'sql',
  symbolMap: ReadonlyMap<string, ExamCodeSymbolInfo>,
): SymRange[] {
  const cmtIdx = findCommentIndex(line, language);
  const candidates: SymRange[] = [];

  for (const [token, symbol] of symbolMap) {
    if (!token) continue;
    let idx = line.indexOf(token);
    while (idx !== -1) {
      const inComment = cmtIdx !== -1 && idx >= cmtIdx;
      if (!inComment && matchesWithBoundary(line, idx, token) && !isInsideStringLiteral(line, idx)) {
        candidates.push({ start: idx, end: idx + token.length, symbol });
      }
      idx = line.indexOf(token, idx + token.length);
    }
  }

  candidates.sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: SymRange[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some((x) => cand.start < x.end && cand.end > x.start);
    if (!overlaps) accepted.push(cand);
  }
  accepted.sort((a, b) => a.start - b.start);
  return accepted;
}

function syntaxClass(token: string, language: 'cpp' | 'sql'): string {
  if (token.startsWith('//') || (language === 'sql' && token.startsWith('--'))) return 'tok-cmt';
  if (token.startsWith('#')) return 'tok-pre';
  if (token.startsWith('"') || token.startsWith("'")) return 'tok-str';
  if (/^(0x|\d)/.test(token)) return 'tok-num';
  if (language === 'cpp') {
    if (CPP_KEYWORDS.has(token)) return 'tok-kw';
    if (CPP_TYPES.has(token)) return 'tok-type';
  } else if (language === 'sql') {
    if (SQL_KEYWORDS.has(token.toUpperCase())) return 'tok-kw';
  }
  return '';
}

function renderSyntaxSegment(segment: string, language: 'cpp' | 'sql', keyPrefix: string): ReactNode[] {
  if (!segment) return [];
  const out: ReactNode[] = [];
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      out.push(segment.slice(lastIndex, match.index));
    }
    const token = match[0];
    const cls = syntaxClass(token, language);
    out.push(
      cls ? (
        <span key={`${keyPrefix}-${match.index}`} className={cls}>
          {token}
        </span>
      ) : (
        token
      ),
    );
    lastIndex = match.index + token.length;
  }
  if (lastIndex < segment.length) {
    out.push(segment.slice(lastIndex));
  }
  return out;
}

export const InteractiveWorkflowCode = memo(function InteractiveWorkflowCode({
  scopeId,
  code,
  language,
  title,
  onJumpToRef,
}: InteractiveWorkflowCodeProps) {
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

  const symbolMap = useMemo(
    () => findSymbolsForScope(scopeId, EXAM_CODE_SYMBOLS),
    [scopeId],
  );

  const lines = useMemo(() => code.split('\n'), [code]);
  const showLineNums = lines.length >= 3;

  useEffect(() => {
    closeNow();
  }, [scopeId, closeNow]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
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

  const renderLine = (line: string, lineIdx: number): ReactNode => {
    if (!line.length) return '';
    const ranges = findSymbolRanges(line, language, symbolMap);
    if (!ranges.length) return renderSyntaxSegment(line, language, `${lineIdx}-s`);

    const out: ReactNode[] = [];
    let cursor = 0;
    for (const r of ranges) {
      if (r.start > cursor) {
        out.push(...renderSyntaxSegment(line.slice(cursor, r.start), language, `${lineIdx}-${cursor}`));
      }
      const text = line.slice(r.start, r.end);
      const isSymActive = popover?.symbol.id === r.symbol.id;
      const cls = [
        'av-wf-sym',
        `av-bp-accent-${r.symbol.accent}`,
        isSymActive ? 'is-sym-active' : '',
      ]
        .filter(Boolean)
        .join(' ');
      out.push(
        <button
          key={`${lineIdx}-sym-${r.start}`}
          type="button"
          className={cls}
          aria-haspopup="dialog"
          aria-expanded={isSymActive && popover?.pinned ? true : undefined}
          onMouseEnter={(e) => handleHover(r.symbol, e.currentTarget)}
          onMouseLeave={scheduleClose}
          onClick={(e) => {
            e.stopPropagation();
            handleClick(r.symbol, e.currentTarget);
          }}
        >
          {renderSyntaxSegment(text, language, `${lineIdx}-in-${r.start}`)}
        </button>,
      );
      cursor = r.end;
    }
    if (cursor < line.length) {
      out.push(...renderSyntaxSegment(line.slice(cursor), language, `${lineIdx}-${cursor}`));
    }
    return out;
  };

  return (
    <div className={`code-card av-wf-code${showLineNums ? ' has-line-nums' : ''}`}>
      <div className="code-card-head">
        <div className="code-card-title-wrap">
          <span className="code-card-title">{title}</span>
        </div>
        <div className="av-bp-actions">
          <span className="code-card-hint">悬停或点击虚线标识查看参数与归属</span>
          <button
            type="button"
            className={`code-copy-btn${copied ? ' is-copied' : ''}`}
            onClick={handleCopy}
            aria-label="复制代码"
          >
            {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>
      <div className="code-scroll">
        {showLineNums && (
          <div className="code-line-nums" aria-hidden="true">
            {lines.map((_, i) => i + 1).join('\n')}
          </div>
        )}
        <pre>
          <code>
            {lines.map((line, i) => (
              <span key={i} className="code-line" data-line={showLineNums ? i + 1 : undefined}>
                {renderLine(line, i)}
                {i < lines.length - 1 ? '\n' : ''}
              </span>
            ))}
          </code>
        </pre>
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
});
