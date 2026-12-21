import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, ListChecks, Waypoints } from 'lucide-react';
import type { AtlasEdge, AtlasNode, AtlasTrackMeta, AtlasVizId } from './vizTypes';

interface Props {
  tracks: readonly AtlasTrackMeta[];
  nodes: readonly AtlasNode[];
  edges: readonly AtlasEdge[];
  activeNodeId?: string | null;
  onSelectNode?: (nodeId: string) => void;
  onJumpToViz?: (vizId: AtlasVizId) => void;
  onNavigate?: (path: string) => void;
}

type Point = { x: number; y: number };
const half = 86;

function labelLines(label: string) {
  // Count Latin identifiers as units so mixed labels never break inside a word.
  const lines = [''];
  let width = 0;
  for (const token of label.match(/[a-zA-Z0-9_]+|./gu) ?? []) {
    const size = /^[\x20-\x7e]+$/.test(token) ? token.length * 0.58 : 1;
    if (width && width + size > 11) {
      lines.push('');
      width = 0;
    }
    lines[lines.length - 1] += token;
    width += size;
  }
  return lines.map((line) => line.trim());
}

function route(a: Point, b: Point) {
  const dx = Math.sign(b.x - a.x);
  const dy = Math.sign(b.y - a.y);
  const start = a.x + dx * half;
  const end = b.x - dx * half;
  if (Math.abs(a.x - b.x) === 220) {
    const mid = (start + end) / 2;
    return `M${start} ${a.y} C${mid + 16 * dx} ${a.y} ${mid - 16 * dx} ${b.y} ${end} ${b.y}`;
  }
  if (!dx) {
    const side = a.x + half;
    return `M${side} ${a.y} C${side + 31} ${a.y} ${side + 31} ${b.y} ${side} ${b.y}`;
  }
  // Use the gap between rows for links that skip a column.
  const rail = a.y + (dy || -1) * 35;
  return `M${start} ${a.y} Q${start + dx * 18} ${a.y} ${start + dx * 18} ${rail} H${end - dx * 18} C${end - dx * 18} ${rail} ${end - dx * 24} ${b.y} ${end} ${b.y}`;
}

export function KnowledgeWebSvg({
  tracks,
  nodes,
  edges,
  activeNodeId,
  onSelectNode,
  onJumpToViz,
  onNavigate,
}: Props) {
  const [chosen, select] = useState<string>();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const arrowId = useId();
  const cardClipId = `${arrowId}-clip`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const selected = activeNodeId === undefined ? chosen ?? nodes[0]?.id : activeNodeId;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const active = byId.get(selected ?? '') ?? nodes[0];
  const points = new Map<string, Point>();
  let height = 0;
  const lanes = [...tracks]
    .sort((a, b) => a.order - b.order)
    .map((track) => {
      const top = height;
      const counts = [0, 0, 0, 0];
      const members = nodes.filter((n) => n.trackId === track.id).sort((a, b) => a.col - b.col);
      for (const n of members) points.set(n.id, { x: 234 + n.col * 220, y: top + 44 + 76 * counts[n.col]++ });
      height += 12 + 76 * Math.max(1, ...counts);
      return { track, top, members, size: height - top, color: `var(--swatch-${track.accent})` };
    });
  const selectedPoint = selected ? points.get(selected) : undefined;
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || !selectedPoint) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 0) return;
    const svgWidth = svgRef.current?.getBoundingClientRect().width || scroller.scrollWidth || 1010;
    const scale = svgWidth / 1010;
    const nodeLeft = (selectedPoint.x - half) * scale;
    const nodeRight = (selectedPoint.x + half) * scale;
    const margin = 16;
    const visibleLeft = scroller.scrollLeft;
    const visibleRight = visibleLeft + scroller.clientWidth;
    if (nodeLeft >= visibleLeft + margin && nodeRight <= visibleRight - margin) return;
    const target = Math.max(
      0,
      Math.min(maxScroll, Math.round(selectedPoint.x * scale - scroller.clientWidth / 2)),
    );
    if (typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({ left: target, behavior: 'instant' as ScrollBehavior });
    } else {
      scroller.scrollLeft = target;
    }
  }, [selected, selectedPoint?.x]);
  const getRelatedEdges = (nodeId: string) =>
    edges.filter(
      (e) => (e.from === nodeId || e.to === nodeId) && byId.has(e.from) && byId.has(e.to),
    );
  const [transition, setTransition] = useState<{
    currentId: string | undefined;
    exiting: { node: AtlasNode; related: readonly AtlasEdge[]; key: number } | null;
    seq: number;
  }>(() => ({ currentId: active?.id, exiting: null, seq: 0 }));
  if (active && transition.currentId !== active.id) {
    const reduced =
      typeof window !== 'undefined' &&
      (document.documentElement.dataset.motion === 'reduced' ||
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
    const prevNode = !reduced && transition.currentId ? byId.get(transition.currentId) : undefined;
    const nextSeq = transition.seq + 1;
    setTransition({
      currentId: active.id,
      exiting: prevNode
        ? { node: prevNode, related: getRelatedEdges(prevNode.id), key: nextSeq }
        : null,
      seq: nextSeq,
    });
  }
  if (!active) return <p className="av">暂无知识节点。</p>;
  const related = getRelatedEdges(active.id);
  const lit = new Set(related.flatMap((e) => [e.from, e.to]));
  lit.add(active.id);
  const hotEdges = new Set(related);
  // Follow prerequisite chains backwards and cross-chapter links forwards.
  for (const kind of ['prerequisite', 'cross-chapter'] as const) {
    const upstream = kind === 'prerequisite';
    const queue = new Set([active.id]);
    for (const id of queue) {
      for (const e of edges) {
        if (e.kind !== kind || (upstream ? e.to : e.from) !== id) continue;
        const neighbor = upstream ? e.from : e.to;
        if (!byId.has(neighbor)) continue;
        queue.add(neighbor);
        lit.add(neighbor);
        hotEdges.add(e);
      }
    }
  }
  const highlight = Boolean(active);
  function pick(id: string) {
    select(id);
    onSelectNode?.(id);
  }
  const canHoverAnimate = () =>
    typeof window !== 'undefined' &&
    document.documentElement.dataset.motion !== 'reduced' &&
    Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const exiting = transition.exiting;
  const renderDetailBody = (node: AtlasNode, nodeEdges: readonly AtlasEdge[], interactive: boolean) => {
    const nodeViz = node.vizId;
    return (
      <>
        <div className="av-stack">
          <h3>{node.label}</h3>
          <p>{node.summary}</p>
          <div className="av-grid">
            <div className="av-note">
              <b>核心真相</b>
              <p>{node.truth}</p>
            </div>
            <div className="av-note av-warn">
              <b>考场考向</b>
              <p>{node.examFocus}</p>
            </div>
          </div>
          {nodeEdges.map((e, i) => (
            <div className="av-relation" key={i}>
              <b>
                {e.kind === 'cross-chapter' ? '跨章' : '前置'} · {byId.get(e.from)?.label} →{' '}
                {byId.get(e.to)?.label}
              </b>
              <p>{e.note}</p>
            </div>
          ))}
        </div>
        <div className="av-row">
          {nodeViz && onJumpToViz && (
            <button
              type="button"
              className="av-next"
              tabIndex={interactive ? undefined : -1}
              onClick={interactive ? () => onJumpToViz(nodeViz) : undefined}
            >
              <Waypoints />
              打开微剧场
            </button>
          )}
          {[node.studyPath, node.quizPath].map((path, i) => {
            const label = i ? (
              <>
                <ListChecks />
                对应题库
              </>
            ) : (
              <>
                <BookOpen />
                阅读章节
              </>
            );
            return (
              path &&
              (onNavigate ? (
                <button
                  key={i}
                  type="button"
                  tabIndex={interactive ? undefined : -1}
                  onClick={interactive ? () => onNavigate(path) : undefined}
                >
                  {label}
                </button>
              ) : (
                <a key={i} href={path} tabIndex={interactive ? undefined : -1}>
                  {label}
                </a>
              ))
            );
          })}
        </div>
      </>
    );
  };
  return (
    <div className="av">
      <div className="av-row av-label">
        <span className="av-key">前置依赖</span>
        <span className="av-key av-cross">跨章延伸</span>点击节点确认切换关联
      </div>
      <div className="av-scroll" ref={scrollRef}>
        <svg className="av-map" ref={svgRef} viewBox={`0 0 1010 ${height}`} role="group" aria-label="四条知识主脉">
          <defs>
            <marker
              id={arrowId}
              markerWidth="8"
              markerHeight="8"
              refX="8"
              refY="4"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path d="M0 0 L8 4 L0 8 Z" fill="context-stroke" />
            </marker>
            <clipPath id={cardClipId}>
              <rect x={-half} y="-26" width={2 * half} height="52" rx="9" />
            </clipPath>
            {lanes.map(({ track, color }) => (
              <radialGradient
                key={track.id}
                id={`${arrowId}-glow-${track.id}`}
                cx="50%"
                cy="50%"
                r="50%"
              >
                <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.26 }} />
                <stop offset="55%" style={{ stopColor: color, stopOpacity: 0.1 }} />
                <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
              </radialGradient>
            ))}
          </defs>
          {lanes.map(({ track, top, size, color }) => (
            <g key={track.id} fill={color}>
              <rect y={top + 2} width="1010" height={size - 4} rx="10" opacity=".055" />
              <text x="16" y={top + size / 2 - 6} className="av-number">
                {String(track.order).padStart(2, '0')}
              </text>
              <text x="16" y={top + size / 2 + 15}>
                {track.label.length <= 9 ? track.label : track.shortLabel}
              </text>
              <title>
                {track.label} · {track.summary}
              </title>
            </g>
          ))}
          {edges.map((e, i) => {
            const a = points.get(e.from),
              b = points.get(e.to);
            if (!a || !b) return null;
            const cross = e.kind === 'cross-chapter';
            const hot = highlight && hotEdges.has(e);
            const peek = Boolean(
              hoveredId && hoveredId !== active.id && (e.from === hoveredId || e.to === hoveredId),
            );
            return (
              <path
                key={i}
                className="av-edge"
                data-hot={hot ? 'true' : 'false'}
                data-peek={peek ? 'true' : 'false'}
                d={route(a, b)}
                fill="none"
                opacity={!highlight || hot ? 1 : peek ? 0.44 : 0.16}
                markerEnd={`url(#${arrowId})`}
                stroke={cross ? 'var(--accent)' : hot ? 'var(--ink)' : 'var(--muted)'}
                strokeWidth={hot ? 2.5 : peek ? 1.8 : 1.4}
                strokeDasharray={cross ? '5 4' : undefined}
              >
                <title>{e.note}</title>
              </path>
            );
          })}
          {lanes.map(({ track, members, color }) =>
            members.map((n) => {
              const { x, y } = points.get(n.id)!;
              const isSelected = n.id === active.id;
              const isRelated = lit.has(n.id);
              const lines = labelLines(n.label);
              return (
                <g
                  key={n.id}
                  className="av-node"
                  data-selected={isSelected ? 'true' : 'false'}
                  data-related={isRelated ? 'true' : 'false'}
                  role="button"
                  tabIndex={0}
                  aria-label={`${track.label}，${n.label}`}
                  aria-pressed={isSelected}
                  transform={`translate(${x} ${y})`}
                  color={color}
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'touch') setHoveredId(n.id);
                  }}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'touch' || !canHoverAnimate()) return;
                    const hit = e.currentTarget.querySelector<SVGRectElement>('.av-node-hit');
                    const rect = (hit ?? e.currentTarget).getBoundingClientRect();
                    const nx = Math.max(
                      -1,
                      Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1),
                    );
                    const ny = Math.max(
                      -1,
                      Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1),
                    );
                    const inner = e.currentTarget.querySelector<SVGGElement>('.av-node-inner');
                    if (inner) {
                      const tx = (nx * 2.4).toFixed(2);
                      const ty = (-2 + ny * 1.6).toFixed(2);
                      const rot = (nx * 0.65).toFixed(2);
                      const scale = isSelected ? '1.012' : '1.022';
                      inner.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale})`;
                    }
                    const spot = e.currentTarget.querySelector<SVGCircleElement>('.av-node-spot');
                    if (spot) {
                      spot.setAttribute('cx', (nx * half).toFixed(1));
                      spot.setAttribute('cy', (ny * 26).toFixed(1));
                    }
                  }}
                  onPointerLeave={(e) => {
                    setHoveredId((cur) => (cur === n.id ? null : cur));
                    const inner = e.currentTarget.querySelector<SVGGElement>('.av-node-inner');
                    if (inner) inner.style.transform = '';
                  }}
                  onPointerDown={(e) => {
                    const inner = e.currentTarget.querySelector<SVGGElement>('.av-node-inner');
                    if (inner) inner.style.transform = '';
                  }}
                  onClick={() => pick(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pick(n.id);
                    }
                  }}
                >
                  <rect
                    className="av-node-hit"
                    x={-half - 2}
                    y="-28"
                    width={2 * half + 4}
                    height="56"
                    rx="10"
                    fill="transparent"
                  />
                  <g className="av-node-inner">
                    <rect
                      className="av-node-halo"
                      x={-half - 3}
                      y="-29"
                      width={2 * half + 6}
                      height="58"
                      rx="12"
                      fill="none"
                    />
                    <rect
                      className="av-node-card"
                      x={-half}
                      y="-26"
                      width={2 * half}
                      height="52"
                      rx="9"
                    />
                    <rect
                      className="av-node-wash"
                      x={-half + 1}
                      y="-25"
                      width={2 * half - 2}
                      height="50"
                      rx="8"
                    />
                    <g clipPath={`url(#${cardClipId})`} pointerEvents="none">
                      <circle
                        className="av-node-spot"
                        cx="0"
                        cy="0"
                        r="88"
                        fill={`url(#${arrowId}-glow-${track.id})`}
                      />
                    </g>
                    {isSelected && (
                      <circle
                        key={`rip-${active.id}`}
                        className="av-node-ripple"
                        cx="-74"
                        cy="0"
                        r="3.5"
                        fill="none"
                      />
                    )}
                    <circle className="av-node-dot-ring" cx="-74" cy="0" r="6.5" fill="none" />
                    <circle className="av-node-dot" cx="-74" cy="0" r="3.5" />
                    {lines.slice(0, 2).map((s, i) => (
                      <text
                        key={i}
                        x="4"
                        y={lines.length > 1 ? i * 19 - 4 : 5}
                        textAnchor="middle"
                        fill="var(--ink)"
                      >
                        {i && lines.length > 2 ? s.slice(0, 10) + '…' : s}
                      </text>
                    ))}
                  </g>
                  <title>{n.label}</title>
                </g>
              );
            }),
          )}
        </svg>
      </div>
      <div className="av-detail-shell" aria-live="polite">
        {exiting && (
          <div
            key={`exit-${exiting.key}`}
            className="av-detail-panel av-detail-exiting"
            aria-hidden="true"
            onAnimationEnd={() =>
              setTransition((curr) =>
                curr.exiting?.key === exiting.key ? { ...curr, exiting: null } : curr,
              )
            }
          >
            {renderDetailBody(exiting.node, exiting.related, false)}
          </div>
        )}
        <div key={active.id} className="av-detail-panel av-detail-entering">
          {renderDetailBody(active, related, true)}
        </div>
      </div>
    </div>
  );
}
