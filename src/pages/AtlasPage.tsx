import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Eye,
  EyeOff,
  ListChecks,
  ListTree,
  Sparkles,
  Target,
} from 'lucide-react';
import { ModuleTitle, type TitleSegment } from '../components/common/ModuleTitle';
import { SegmentedTabs } from '../components/common/SegmentedTabs';
import {
  CallbackFlowViz,
  ConstFriendLockViz,
  CtorChainViz,
  ExamBlueprintBar,
  FileStreamByteViz,
  KnowledgeWebSvg,
  OperatorExpandViz,
  PolyMatrixViz,
} from '../components/atlas';
import { CodeBlock } from '../components/study';
import {
  ATLAS_CONTRAST_CARDS,
  ATLAS_EDGES,
  ATLAS_ERROR_GROUPS,
  ATLAS_NODES,
  ATLAS_TRACKS,
  ATLAS_VIZ_LIST,
  ENGINEERING_QUICK_CARDS,
  EXAM_RUBRIC_PARTS,
  EXAM_STRATEGY_CARDS,
} from '../data/atlas';
import type { AtlasAccentToken, AtlasErrorGroupId, AtlasTrackId, AtlasVizId } from '../types';
import { prefersReducedMotion } from '../utils/motion';
import '../styles/atlas.css';

const ATLAS_TITLE_SEGMENTS: TitleSegment[] = [
  { text: '思维图谱与' },
  { text: '查漏补缺', em: true },
];

const PRIORITY_LABEL = {
  P0: { text: 'P0 核心', cls: 'is-danger' },
  P1: { text: 'P1 重点', cls: 'is-accent' },
  P2: { text: 'P2 拓展', cls: '' },
} as const;

const ATLAS_TOC_ITEMS = [
  { id: 'atlas-web', num: '01', title: '全局知识网络', sub: '4 条主脉 · 16 节点' },
  { id: 'atlas-viz', num: '02', title: '六大直觉剧场', sub: '6 个交互机制' },
  { id: 'atlas-wall', num: '03', title: 'M1–M9 红绿对比墙', sub: '27 张对照卡' },
  { id: 'atlas-blueprint', num: '04', title: '期末得分骨架与工程速览', sub: '30 分采分条 · 4 工程' },
] as const;

type AtlasTocId = (typeof ATLAS_TOC_ITEMS)[number]['id'];

function trackAccentClass(accent: AtlasAccentToken): string {
  return `atlas-accent-${accent}`;
}

function renderTheater(vizId: AtlasVizId) {
  switch (vizId) {
    case 'callback-flow':
      return <CallbackFlowViz />;
    case 'ctor-chain':
      return <CtorChainViz />;
    case 'const-friend':
      return <ConstFriendLockViz />;
    case 'operator-expand':
      return <OperatorExpandViz />;
    case 'poly-matrix':
      return <PolyMatrixViz />;
    case 'file-stream':
      return <FileStreamByteViz />;
  }
}

export function AtlasPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const webRef = useRef<HTMLElement>(null);
  const vizRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLElement>(null);
  const blueprintRef = useRef<HTMLElement>(null);

  const nodeParam = searchParams.get('node');
  const vizParam = searchParams.get('viz') as AtlasVizId | null;
  const cardParam = searchParams.get('card');
  const groupParam = (searchParams.get('group') ?? 'all') as AtlasErrorGroupId | 'all';

  const trackById = useMemo(
    () => new Map(ATLAS_TRACKS.map((track) => [track.id, track])),
    [],
  );

  const [activeNodeId, setActiveNodeId] = useState<string | null>(
    () => (nodeParam && ATLAS_NODES.some((n) => n.id === nodeParam) ? nodeParam : ATLAS_NODES[0]?.id ?? null),
  );
  const [activeVizId, setActiveVizId] = useState<AtlasVizId>(
    () => (vizParam && ATLAS_VIZ_LIST.some((v) => v.id === vizParam) ? vizParam : 'callback-flow'),
  );
  const [trackFilter, setTrackFilter] = useState<AtlasTrackId | 'all'>('all');
  const [trackMenuOpen, setTrackMenuOpen] = useState(false);
  const [hideTruth, setHideTruth] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Set<string>>(() => new Set());
  const [focusedCardId, setFocusedCardId] = useState<string | null>(cardParam);
  const [tocOpen, setTocOpen] = useState<boolean>(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true),
  );
  const [activeSectionId, setActiveSectionId] = useState<AtlasTocId>('atlas-web');

  const trackSelectRef = useRef<HTMLDivElement>(null);
  const trackTriggerRef = useRef<HTMLButtonElement>(null);

  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  const scrollToEl = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };

  const sectionTarget = (id: AtlasTocId): HTMLElement | null => {
    switch (id) {
      case 'atlas-web':
        return webRef.current;
      case 'atlas-viz':
        return vizRef.current;
      case 'atlas-wall':
        return wallRef.current;
      case 'atlas-blueprint':
        return blueprintRef.current;
    }
  };

  const handleJumpSection = (id: AtlasTocId) => {
    setActiveSectionId(id);
    scrollToEl(sectionTarget(id));
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setTocOpen(false);
    }
  };

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets: HTMLElement[] = [];
    for (const item of ATLAS_TOC_ITEMS) {
      const el = sectionTarget(item.id);
      if (el) targets.push(el);
    }
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0]?.target.id as AtlasTocId | undefined;
        if (top && ATLAS_TOC_ITEMS.some((item) => item.id === top)) {
          setActiveSectionId(top);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );
    for (const el of targets) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!trackMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!trackSelectRef.current?.contains(event.target as Node)) {
        setTrackMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setTrackMenuOpen(false);
        trackTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [trackMenuOpen]);

  useEffect(() => {
    if (nodeParam && ATLAS_NODES.some((n) => n.id === nodeParam)) {
      setActiveNodeId(nodeParam);
      scrollToEl(webRef.current);
    }
  }, [nodeParam]);

  useEffect(() => {
    if (vizParam && ATLAS_VIZ_LIST.some((v) => v.id === vizParam)) {
      setActiveVizId(vizParam);
      scrollToEl(vizRef.current);
    }
  }, [vizParam]);

  useEffect(() => {
    if (!cardParam) return;
    if (!ATLAS_CONTRAST_CARDS.some((c) => c.id === cardParam)) return;
    setTrackFilter('all');
    setFocusedCardId(cardParam);
    setRevealedCards((prev) => new Set(prev).add(cardParam));
    const timer = window.setTimeout(() => {
      const target = document.getElementById(`atlas-card-${cardParam}`);
      target?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [cardParam]);

  const activeVizMeta = useMemo(
    () => ATLAS_VIZ_LIST.find((v) => v.id === activeVizId) ?? ATLAS_VIZ_LIST[0],
    [activeVizId],
  );
  const activeVizTrack = activeVizMeta ? trackById.get(activeVizMeta.trackId) : undefined;

  const activeGroupMeta = useMemo(
    () => (groupParam === 'all' ? undefined : ATLAS_ERROR_GROUPS.find((g) => g.id === groupParam)),
    [groupParam],
  );

  const filteredCards = useMemo(
    () =>
      ATLAS_CONTRAST_CARDS.filter((card) => {
        if (groupParam !== 'all' && card.errorGroup !== groupParam) return false;
        if (trackFilter !== 'all' && card.trackId !== trackFilter) return false;
        return true;
      }),
    [groupParam, trackFilter],
  );

  const trackOptions = useMemo(() => {
    const scoped = ATLAS_CONTRAST_CARDS.filter(
      (card) => groupParam === 'all' || card.errorGroup === groupParam,
    );
    const counts = new Map<AtlasTrackId, number>();
    for (const card of scoped) {
      counts.set(card.trackId, (counts.get(card.trackId) ?? 0) + 1);
    }
    return [
      { id: 'all' as const, label: '全部主脉', accent: null as AtlasAccentToken | null, count: scoped.length },
      ...ATLAS_TRACKS.map((track) => ({
        id: track.id,
        label: track.label,
        accent: track.accent as AtlasAccentToken | null,
        count: counts.get(track.id) ?? 0,
      })),
    ];
  }, [groupParam]);

  const activeTrackOption = trackOptions.find((opt) => opt.id === trackFilter) ?? trackOptions[0];
  const activeSectionMeta = ATLAS_TOC_ITEMS.find((item) => item.id === activeSectionId) ?? ATLAS_TOC_ITEMS[0];

  const handleTrackTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!trackMenuOpen) {
      setTrackMenuOpen(true);
      return;
    }
    const idx = trackOptions.findIndex((opt) => opt.id === trackFilter);
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const nextIdx = (idx + delta + trackOptions.length) % trackOptions.length;
    setTrackFilter(trackOptions[nextIdx].id);
  };

  const handleJumpToViz = (vizId: AtlasVizId) => {
    setActiveVizId(vizId);
    const next = new URLSearchParams(searchParams);
    next.set('viz', vizId);
    next.delete('card');
    setSearchParams(next, { replace: true });
    scrollToEl(vizRef.current);
  };

  const handleSelectGroup = (group: AtlasErrorGroupId | 'all') => {
    const next = new URLSearchParams(searchParams);
    next.delete('card');
    if (group === 'all') next.delete('group');
    else next.set('group', group);
    setFocusedCardId(null);
    setSearchParams(next, { replace: true });
  };

  const handleToggleReveal = (cardId: string) => {
    setRevealedCards((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) next.delete(cardId);
      else next.add(cardId);
      return next;
    });
  };

  const handleToggleHideTruth = () => {
    setHideTruth((prev) => {
      if (!prev) setRevealedCards(new Set());
      return !prev;
    });
  };

  return (
    <main className="page-wide atlas-page">
      {/* Editorial Hero */}
      <header className="atlas-hero">
        <div className="atlas-hero-top">
          <div>
            <p className="atlas-kicker mono-num">ATLAS · 概念互联 · 直觉纠偏 · 零刷题压力</p>
            <ModuleTitle
              variant="atlas"
              style={{ fontSize: 'clamp(26px, 4vw, 34px)', lineHeight: 1.25 }}
              segments={ATLAS_TITLE_SEGMENTS}
            />
            <p className="atlas-subtitle">
              先把 12 章核心机制织成一张可点击的知识网，再用 6 个微交互机关打破反直觉误区，按 M1–M9 跨章归类查漏补缺，最后落回期末四题型与 30 分综合题官方得分骨架。
            </p>
          </div>
          <div className="atlas-hero-badges">
            <span className="tag-pill is-accent mono-num">{ATLAS_TRACKS.length} 条学习主脉</span>
            <span className="tag-pill mono-num">{ATLAS_VIZ_LIST.length} 个交互剧场</span>
            <span className="tag-pill mono-num">{ATLAS_CONTRAST_CARDS.length} 张红绿对照卡</span>
            <span className="tag-pill is-success">专注理解</span>
          </div>
        </div>
      </header>

      {/* Collapsible Sticky Directory (01–04) */}
      <nav className={`atlas-toc ${tocOpen ? 'is-open' : ''}`} aria-label="思维图谱本页目录">
        <button
          type="button"
          className="atlas-toc-toggle"
          aria-expanded={tocOpen}
          aria-controls="atlas-toc-list"
          onClick={() => setTocOpen((open) => !open)}
        >
          <span className="atlas-toc-toggle-left">
            <ListTree size={15} className="atlas-toc-icon" aria-hidden="true" />
            <span className="atlas-toc-heading">本页目录</span>
            <span className="atlas-toc-current">
              <span className="mono-num">{activeSectionMeta.num}</span> {activeSectionMeta.title}
            </span>
          </span>
          <span className="atlas-toc-toggle-right">
            <span>{tocOpen ? '收起' : '展开'}</span>
            <ChevronDown size={15} className="atlas-toc-chevron" aria-hidden="true" />
          </span>
        </button>

        <div id="atlas-toc-list" className="atlas-toc-drawer" aria-hidden={!tocOpen}>
          <div className="atlas-toc-drawer-inner">
            <div className="atlas-toc-grid">
              {ATLAS_TOC_ITEMS.map((item) => {
                const isCurrent = activeSectionId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`atlas-toc-item ${isCurrent ? 'is-current' : ''}`}
                    tabIndex={tocOpen ? 0 : -1}
                    aria-current={isCurrent ? 'location' : undefined}
                    onClick={() => handleJumpSection(item.id)}
                  >
                    <span className="atlas-toc-item-num mono-num">{item.num}</span>
                    <span className="atlas-toc-item-text">
                      <span className="atlas-toc-item-title">{item.title}</span>
                      <span className="atlas-toc-item-sub">{item.sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* 01 · Interactive Knowledge Network */}
      <section ref={webRef} id="atlas-web" className="atlas-section" aria-label="全书知识网络关系图">
        <div className="atlas-sec-head">
          <div className="editorial-idx" aria-hidden="true">01</div>
          <div>
            <p className="editorial-kicker mono-num">NETWORK · 先见森林，再见树木</p>
            <h2 className="atlas-sec-title">全书知识网络关系图</h2>
            <p className="atlas-sec-lede">
              点击任意节点即可点亮它的前置依赖（实线）与跨章延伸（虚线），下方同步展示底层真相、考场考向以及直达精讲、微剧场和题库的入口。
            </p>
          </div>
        </div>

        <div className="atlas-track-legend" aria-label="四条主脉色标图例">
          {ATLAS_TRACKS.map((track) => (
            <span key={track.id} className={`atlas-track-pill ${trackAccentClass(track.accent)}`}>
              <span className="atlas-track-dot" aria-hidden="true" />
              <span>{track.label}</span>
            </span>
          ))}
        </div>

        <div className="atlas-surface-panel">
          <KnowledgeWebSvg
            tracks={ATLAS_TRACKS}
            nodes={ATLAS_NODES}
            edges={ATLAS_EDGES}
            activeNodeId={activeNodeId}
            onSelectNode={setActiveNodeId}
            onJumpToViz={handleJumpToViz}
            onNavigate={(path) => navigate(path)}
          />
        </div>
      </section>

      {/* 02 · Six Interactive Intuition-Repair Theaters */}
      <section ref={vizRef} id="atlas-viz" className="atlas-section" aria-label="六大直觉纠偏可视化剧场">
        <div className="atlas-sec-head">
          <div className="editorial-idx" aria-hidden="true">02</div>
          <div>
            <p className="editorial-kicker mono-num">INTERACTIVE · 动手拨两下，机制刻进脑子</p>
            <h2 className="atlas-sec-title">六大直觉纠偏可视化剧场</h2>
            <p className="atlas-sec-lede">
              专门补齐现有 7 个实验台之外、最容易靠死记硬背翻车的 6 个底层机制。无需写代码，点击切换参数即可实时观察变化。
            </p>
          </div>
        </div>

        <SegmentedTabs
          className="lab-tabs atlas-viz-tabs"
          role="group"
          aria-label="选择可视化微剧场"
        >
          {ATLAS_VIZ_LIST.map((viz) => (
            <button
              type="button"
              key={viz.id}
              className={`lab-tab-btn ${activeVizId === viz.id ? 'is-active' : ''}`}
              aria-pressed={activeVizId === viz.id}
              onClick={() => setActiveVizId(viz.id)}
            >
              <span className="mono-num" style={{ marginRight: 4, opacity: 0.72 }}>
                {viz.order}.
              </span>
              {viz.shortTitle}
            </button>
          ))}
        </SegmentedTabs>

        {activeVizMeta && (
          <div className="atlas-viz-frame">
            <div key={activeVizMeta.id} className="atlas-viz-stage atlas-fade-in">
              <div className="atlas-viz-head">
                <div>
                  <div className="atlas-viz-meta">
                    {activeVizTrack && (
                      <span className={`atlas-track-pill ${trackAccentClass(activeVizTrack.accent)}`}>
                        <span className="atlas-track-dot" aria-hidden="true" />
                        {activeVizTrack.shortLabel}
                      </span>
                    )}
                    <span className="tag-pill mono-num">
                      关联第 {activeVizMeta.chapterIds.map((id) => Number(id.slice(2))).join('、')} 章
                    </span>
                    {activeVizMeta.errorGroups.map((eg) => (
                      <span key={eg} className="tag-pill mono-num">{eg}</span>
                    ))}
                  </div>
                  <h3 className="atlas-viz-title">{activeVizMeta.title}</h3>
                  <p className="atlas-viz-goal">{activeVizMeta.goal}</p>
                </div>
              </div>

              <div className="atlas-viz-body">{renderTheater(activeVizMeta.id)}</div>

              <div className="atlas-viz-foot">
                <p className="atlas-takeaway">
                  <strong>一句话记住：</strong>
                  {activeVizMeta.takeaway}
                </p>
                <div className="atlas-link-row">
                  <Link
                    to={activeVizMeta.relatedStudyPath}
                    className="btn-secondary"
                    style={{ minHeight: 34, padding: '6px 12px', fontSize: 13 }}
                  >
                    <BookOpen size={14} /> 对应精讲
                  </Link>
                  <Link
                    to={activeVizMeta.relatedQuizPath}
                    className="btn-ghost"
                    style={{ minHeight: 34, padding: '6px 12px', fontSize: 13 }}
                  >
                    <ListChecks size={14} /> 去刷相关题 <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 03 · M1–M9 Misconception Red/Green Contrast Wall */}
      <section ref={wallRef} id="atlas-wall" className="atlas-section" aria-label="高频反直觉红绿对比速览墙">
        <div className="atlas-sec-head">
          <div className="editorial-idx" aria-hidden="true">03</div>
          <div>
            <p className="editorial-kicker mono-num">CONTRAST · 查漏补缺 · 红绿双色记忆锚点</p>
            <h2 className="atlas-sec-title">M1–M9 高频反直觉速览墙</h2>
            <p className="atlas-sec-lede">
              按 9 类跨章节认知卡点聚合整理。你可以直接浏览，也可以打开「先遮住真相」在脑子里默想半秒再揭晓——不计分、不进错题本。
            </p>
          </div>
        </div>

        <div className="atlas-filter-toolbar">
          <div className="atlas-group-pills" role="group" aria-label="按错因分类筛选">
            <button
              type="button"
              className={`atlas-group-btn ${groupParam === 'all' ? 'is-active' : ''}`}
              aria-pressed={groupParam === 'all'}
              onClick={() => handleSelectGroup('all')}
            >
              全部（{ATLAS_CONTRAST_CARDS.length}）
            </button>
            {ATLAS_ERROR_GROUPS.map((group) => (
              <button
                type="button"
                key={group.id}
                className={`atlas-group-btn ${groupParam === group.id ? 'is-active' : ''}`}
                aria-pressed={groupParam === group.id}
                onClick={() => handleSelectGroup(group.id)}
              >
                <span className="mono-num">{group.id}</span>
                <span>{group.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="atlas-filter-subrow">
            <div className="atlas-filter-controls">
              <div className="atlas-select-wrap" ref={trackSelectRef}>
                <button
                  ref={trackTriggerRef}
                  type="button"
                  className={`atlas-select-trigger ${trackMenuOpen ? 'is-open' : ''}`}
                  aria-haspopup="listbox"
                  aria-expanded={trackMenuOpen}
                  aria-label="按学习主脉筛选"
                  onClick={() => setTrackMenuOpen((open) => !open)}
                  onKeyDown={handleTrackTriggerKeyDown}
                >
                  <span className="atlas-select-value">
                    <span
                      className={`atlas-track-dot ${activeTrackOption.accent ? trackAccentClass(activeTrackOption.accent) : ''}`}
                      aria-hidden="true"
                    />
                    <span>{activeTrackOption.label}</span>
                  </span>
                  <ChevronDown size={14} className="atlas-select-chevron" aria-hidden="true" />
                </button>

                {trackMenuOpen && (
                  <div className="atlas-select-menu" role="listbox" aria-label="学习主脉选项">
                    {trackOptions.map((option) => {
                      const selected = option.id === trackFilter;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className={`atlas-select-option ${selected ? 'is-selected' : ''}`}
                          onClick={() => {
                            setTrackFilter(option.id);
                            setTrackMenuOpen(false);
                            trackTriggerRef.current?.focus();
                          }}
                        >
                          <span className="atlas-select-option-label">
                            <span
                              className={`atlas-track-dot ${option.accent ? trackAccentClass(option.accent) : ''}`}
                              aria-hidden="true"
                            />
                            <span>{option.label}</span>
                          </span>
                          <span className="atlas-select-option-meta">
                            <span className="atlas-select-count mono-num">{option.count}</span>
                            {selected && <Check size={14} className="atlas-select-check" aria-hidden="true" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                当前展示 <strong className="mono-num">{filteredCards.length}</strong> 张卡片
              </span>
            </div>

            <button
              type="button"
              className={`icon-pill-btn ${hideTruth ? 'is-active' : ''}`}
              aria-pressed={hideTruth}
              onClick={handleToggleHideTruth}
            >
              {hideTruth ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{hideTruth ? '已开启：先遮住真相' : '先遮住真相 · 点开自查'}</span>
            </button>
          </div>

          {activeGroupMeta && (
            <div className="atlas-group-callout">
              <strong className="mono-num">{activeGroupMeta.id} · {activeGroupMeta.label}：</strong>
              遇到这类题，先问自己——{activeGroupMeta.coreQuestion}
            </div>
          )}
        </div>

        <div className="atlas-cards-grid">
          {filteredCards.map((card) => {
            const track = trackById.get(card.trackId);
            const pMeta = PRIORITY_LABEL[card.priority];
            const isRevealed = !hideTruth || revealedCards.has(card.id);
            return (
              <article
                key={card.id}
                id={`atlas-card-${card.id}`}
                className={`atlas-card ${focusedCardId === card.id ? 'is-focused' : ''}`}
              >
                <div className="atlas-card-head">
                  <div className="atlas-card-tags">
                    <span className={`tag-pill mono-num ${pMeta.cls}`}>{pMeta.text}</span>
                    <span className="tag-pill mono-num">{card.errorGroup}</span>
                    {track && (
                      <span className={`atlas-track-pill ${trackAccentClass(track.accent)}`}>
                        <span className="atlas-track-dot" aria-hidden="true" />
                        {track.shortLabel}
                      </span>
                    )}
                  </div>
                  <span className="mono-num" style={{ fontSize: 12, color: 'var(--muted)' }}>
                    第 {card.chapterIds.map((c) => Number(c.slice(2))).join('/')} 章
                  </span>
                </div>

                <h3 className="atlas-card-title">{card.title}</h3>

                <div className="atlas-box is-myth">
                  <div className="atlas-box-label">
                    <AlertTriangle size={13} /> 常见直觉误区
                  </div>
                  <div>{card.misconception}</div>
                </div>

                {isRevealed ? (
                  <div className="atlas-box is-truth">
                    <div className="atlas-box-label">
                      <CheckCircle2 size={13} /> 底层真相
                    </div>
                    <div>{card.truth}</div>
                    <p className="atlas-anchor-note">
                      <strong>记忆锚点：</strong>{card.anchor}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="atlas-reveal-btn"
                    onClick={() => handleToggleReveal(card.id)}
                  >
                    <Eye size={14} /> 先在心里判断，再点开对照底层真相
                  </button>
                )}

                {isRevealed && card.code && (
                  <CodeBlock code={card.code} language="cpp" title={card.codeCaption} />
                )}

                <div className="atlas-card-foot">
                  <p className="atlas-exam-angle">
                    <strong>考场考向：</strong>{card.examAngle}
                  </p>
                  <div className="atlas-link-row">
                    <Link
                      to={card.studyPath}
                      className="btn-ghost"
                      style={{ minHeight: 32, padding: '4px 10px', fontSize: 12.5 }}
                    >
                      <BookOpen size={13} /> 精讲
                    </Link>
                    <Link
                      to={card.quizPath}
                      className="btn-ghost"
                      style={{ minHeight: 32, padding: '4px 10px', fontSize: 12.5 }}
                    >
                      <ListChecks size={13} /> 对应题
                    </Link>
                    {card.vizId && (
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ minHeight: 32, padding: '4px 10px', fontSize: 12.5 }}
                        onClick={() => handleJumpToViz(card.vizId!)}
                      >
                        <Sparkles size={13} /> 去玩剧场
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 04 · Official Exam Blueprint, Strategies & Engineering Quick Cards */}
      <section ref={blueprintRef} id="atlas-blueprint" className="atlas-section" aria-label="期末四题型得分骨架与工程速览">
        <div className="atlas-sec-head">
          <div className="editorial-idx" aria-hidden="true">04</div>
          <div>
            <p className="editorial-kicker mono-num">EXAM STRATEGY · 把每一行代码写进采分点</p>
            <h2 className="atlas-sec-title">期末得分骨架与考场实战心法</h2>
            <p className="atlas-sec-lede">
              结合教师公布的 30 分综合题真实评分分布与答题建议：设计题用完整类拿稳结构分，综合题分小问绝不留空，只写核心解题逻辑，让 `main` 清晰串联调用顺序。
            </p>
          </div>
        </div>

        <div className="atlas-surface-panel">
          <ExamBlueprintBar parts={EXAM_RUBRIC_PARTS} />
        </div>

        <h3 className="atlas-subhead">
          <Target size={18} style={{ color: 'var(--accent)' }} />
          四题型答题策略与老师核心提醒
        </h3>
        <div className="atlas-strategy-grid">
          {EXAM_STRATEGY_CARDS.map((item) => (
            <article key={item.id} className="atlas-strategy-card">
              <div className="atlas-card-tags">
                <span className="tag-pill is-accent mono-num">{item.pointsLabel}</span>
                <span className="tag-pill">{item.badge}</span>
              </div>
              <h4>{item.title}</h4>
              <p>{item.approach}</p>
              <ul className="atlas-bullet-list">
                {item.keyTakeaways.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
              <div className="atlas-warn-strip">
                <strong>避坑提醒：</strong>{item.dontMiss}
              </div>
            </article>
          ))}
        </div>

        <h3 className="atlas-subhead">
          <Compass size={18} style={{ color: 'var(--accent)' }} />
          工程应用模块速览（Windows · 串口 · TCP · SQL）
        </h3>
        <div className="atlas-eng-grid">
          {ENGINEERING_QUICK_CARDS.map((card) => (
            <article key={card.id} className="atlas-eng-card">
              <div className="atlas-card-tags">
                <span className={`atlas-track-pill ${trackAccentClass(card.accent)}`}>
                  <span className="atlas-track-dot" aria-hidden="true" />
                  第 {Number(card.chapterId.slice(2))} 章
                </span>
              </div>
              <h4>{card.title}</h4>
              <p>{card.tagline}</p>
              <div className="atlas-flow-steps" aria-label="关键流程">
                {card.flowSteps.map((step, idx) => (
                  <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="atlas-flow-chip">{step}</span>
                    {idx < card.flowSteps.length - 1 && (
                      <span className="atlas-flow-arrow" aria-hidden="true">→</span>
                    )}
                  </span>
                ))}
              </div>
              <ul className="atlas-bullet-list">
                {card.keyPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
              <div className="atlas-warn-strip">
                <strong>高频易错：</strong>{card.examPitfall}
              </div>
              <div className="atlas-link-row">
                <Link
                  to={card.studyPath}
                  className="btn-ghost"
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12.5 }}
                >
                  <BookOpen size={13} /> 精讲
                </Link>
                <Link
                  to={card.quizPath}
                  className="btn-ghost"
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12.5 }}
                >
                  <ListChecks size={13} /> 对应题
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
