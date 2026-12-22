import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  FileCode2,
  ListChecks,
  Search,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { SegmentedTabs } from '../common/SegmentedTabs';
import { InteractiveWorkflowCode } from './InteractiveWorkflowCode';
import {
  ATLAS_FUNCTION_CATEGORIES,
  ATLAS_FUNCTIONS,
  ATLAS_HEADER_CATEGORIES,
  ATLAS_HEADERS,
  ATLAS_WORKFLOW_CATEGORIES,
  ATLAS_WORKFLOWS,
} from '../../data/atlasReference';
import type {
  AtlasAccentToken,
  AtlasExamLevel,
  AtlasRefTabId,
} from '../../types';

interface ReferenceHandbookSectionProps {
  activeTab: AtlasRefTabId;
  onTabChange: (tab: AtlasRefTabId) => void;
  focusedItemId: string | null;
  onJumpToRef?: (refItemId: string) => void;
}

const EXAM_LEVEL_META: Record<AtlasExamLevel, { label: string; cls: string }> = {
  must: { label: '必背得分', cls: 'is-danger' },
  frequent: { label: '高频常考', cls: 'is-accent' },
  know: { label: '识读了解', cls: '' },
};

function accentClass(accent: AtlasAccentToken): string {
  return `atlas-accent-${accent}`;
}

function includesQuery(query: string, fields: readonly (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((field) => field && field.toLowerCase().includes(q));
}

export function ReferenceHandbookSection({
  activeTab,
  onTabChange,
  focusedItemId,
  onJumpToRef,
}: ReferenceHandbookSectionProps) {
  const [headerCat, setHeaderCat] = useState<string>('all');
  const [functionCat, setFunctionCat] = useState<string>('all');
  const [workflowCat, setWorkflowCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!focusedItemId) return;
    setSearchQuery('');
    if (focusedItemId.startsWith('hdr-')) setHeaderCat('all');
    if (focusedItemId.startsWith('fn-')) setFunctionCat('all');
    if (focusedItemId.startsWith('wf-')) setWorkflowCat('all');
  }, [focusedItemId]);

  const headerCatMap = useMemo(
    () => new Map(ATLAS_HEADER_CATEGORIES.map((c) => [c.id, c])),
    [],
  );
  const functionCatMap = useMemo(
    () => new Map(ATLAS_FUNCTION_CATEGORIES.map((c) => [c.id, c])),
    [],
  );
  const workflowCatMap = useMemo(
    () => new Map(ATLAS_WORKFLOW_CATEGORIES.map((c) => [c.id, c])),
    [],
  );

  const filteredHeaders = useMemo(
    () =>
      ATLAS_HEADERS.filter((item) => {
        if (headerCat !== 'all' && item.category !== headerCat) return false;
        return includesQuery(searchQuery, [
          item.header,
          item.legacyAlias,
          item.pptRef,
          item.role,
          item.examNote,
          ...item.keyItems,
        ]);
      }),
    [headerCat, searchQuery],
  );

  const filteredFunctions = useMemo(
    () =>
      ATLAS_FUNCTIONS.filter((item) => {
        if (functionCat !== 'all' && item.category !== functionCat) return false;
        return includesQuery(searchQuery, [
          item.name,
          item.signature,
          item.header,
          item.pptRef,
          item.summary,
          item.paramNote,
          item.returnNote,
          item.examTip,
        ]);
      }),
    [functionCat, searchQuery],
  );

  const filteredWorkflows = useMemo(
    () =>
      ATLAS_WORKFLOWS.filter((item) => {
        if (workflowCat !== 'all' && item.category !== workflowCat) return false;
        return includesQuery(searchQuery, [
          item.title,
          item.pptRef,
          item.scenario,
          item.mustWrite,
          item.canOmit,
          item.code,
          ...item.headers,
          ...item.steps,
        ]);
      }),
    [workflowCat, searchQuery],
  );

  const activeCategoryMeta = useMemo(() => {
    if (activeTab === 'headers' && headerCat !== 'all') return headerCatMap.get(headerCat as never);
    if (activeTab === 'functions' && functionCat !== 'all') return functionCatMap.get(functionCat as never);
    if (activeTab === 'workflows' && workflowCat !== 'all') return workflowCatMap.get(workflowCat as never);
    return undefined;
  }, [activeTab, headerCat, functionCat, workflowCat, headerCatMap, functionCatMap, workflowCatMap]);

  const currentCount =
    activeTab === 'headers'
      ? filteredHeaders.length
      : activeTab === 'functions'
        ? filteredFunctions.length
        : filteredWorkflows.length;

  const currentCategory =
    activeTab === 'headers' ? headerCat : activeTab === 'functions' ? functionCat : workflowCat;

  const resetCurrentFilters = () => {
    setSearchQuery('');
    if (activeTab === 'headers') setHeaderCat('all');
    else if (activeTab === 'functions') setFunctionCat('all');
    else setWorkflowCat('all');
  };

  const renderCategoryPills = () => {
    if (activeTab === 'headers') {
      return (
        <>
          <button
            type="button"
            className={`atlas-group-btn ${headerCat === 'all' ? 'is-active' : ''}`}
            aria-pressed={headerCat === 'all'}
            onClick={() => setHeaderCat('all')}
          >
            全部（{ATLAS_HEADERS.length}）
          </button>
          {ATLAS_HEADER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`atlas-group-btn ${headerCat === cat.id ? 'is-active' : ''}`}
              aria-pressed={headerCat === cat.id}
              onClick={() => setHeaderCat(cat.id)}
            >
              {cat.shortLabel}
            </button>
          ))}
        </>
      );
    }
    if (activeTab === 'functions') {
      return (
        <>
          <button
            type="button"
            className={`atlas-group-btn ${functionCat === 'all' ? 'is-active' : ''}`}
            aria-pressed={functionCat === 'all'}
            onClick={() => setFunctionCat('all')}
          >
            全部（{ATLAS_FUNCTIONS.length}）
          </button>
          {ATLAS_FUNCTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`atlas-group-btn ${functionCat === cat.id ? 'is-active' : ''}`}
              aria-pressed={functionCat === cat.id}
              onClick={() => setFunctionCat(cat.id)}
            >
              {cat.shortLabel}
            </button>
          ))}
        </>
      );
    }
    return (
      <>
        <button
          type="button"
          className={`atlas-group-btn ${workflowCat === 'all' ? 'is-active' : ''}`}
          aria-pressed={workflowCat === 'all'}
          onClick={() => setWorkflowCat('all')}
        >
          全部（{ATLAS_WORKFLOWS.length}）
        </button>
        {ATLAS_WORKFLOW_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`atlas-group-btn ${workflowCat === cat.id ? 'is-active' : ''}`}
            aria-pressed={workflowCat === cat.id}
            onClick={() => setWorkflowCat(cat.id)}
          >
            {cat.shortLabel}
          </button>
        ))}
      </>
    );
  };

  return (
    <div className="atlas-ref-shell">
      <div className="atlas-ref-guidance" role="note">
        <Sparkles size={16} className="atlas-ref-guidance-icon" aria-hidden="true" />
        <p>
          <strong>考场细致度标尺（按老师要求）：</strong>
          写出关键头文件与解决问题的核心函数，参数与题设背景（端口、字段、阈值、文件名）保持一致；
          辅助类型转换（如字符串转 double）可简略或用注释交代；综合题建议分小问作答，
          <code className="atlas-inline-code">main()</code> 只展示先后调用顺序，不要重复抄写前几问实现。
        </p>
      </div>

      <SegmentedTabs
        className="lab-tabs atlas-viz-tabs atlas-ref-tabs"
        role="group"
        aria-label="切换速查板块"
      >
        <button
          type="button"
          className={`lab-tab-btn ${activeTab === 'headers' ? 'is-active' : ''}`}
          aria-pressed={activeTab === 'headers'}
          onClick={() => onTabChange('headers')}
        >
          <FileCode2 size={14} aria-hidden="true" />
          <span>1. 头文件分类汇总</span>
          <span className="atlas-ref-tab-count mono-num">{ATLAS_HEADERS.length}</span>
        </button>
        <button
          type="button"
          className={`lab-tab-btn ${activeTab === 'functions' ? 'is-active' : ''}`}
          aria-pressed={activeTab === 'functions'}
          onClick={() => onTabChange('functions')}
        >
          <Code2 size={14} aria-hidden="true" />
          <span>2. 重要函数速查</span>
          <span className="atlas-ref-tab-count mono-num">{ATLAS_FUNCTIONS.length}</span>
        </button>
        <button
          type="button"
          className={`lab-tab-btn ${activeTab === 'workflows' ? 'is-active' : ''}`}
          aria-pressed={activeTab === 'workflows'}
          onClick={() => onTabChange('workflows')}
        >
          <Workflow size={14} aria-hidden="true" />
          <span>3. 工程流程代码骨架</span>
          <span className="atlas-ref-tab-count mono-num">{ATLAS_WORKFLOWS.length}</span>
        </button>
      </SegmentedTabs>

      <div className="atlas-filter-toolbar atlas-ref-toolbar">
        <div className="atlas-group-pills" role="group" aria-label="按分类筛选速查项">
          {renderCategoryPills()}
        </div>

        <div className="atlas-ref-search-row">
          <div className="atlas-ref-search-box">
            <Search size={14} className="atlas-ref-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="atlas-ref-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'headers'
                  ? '搜索头文件或符号（如 fstream、strlen、winsock2）...'
                  : activeTab === 'functions'
                    ? '搜索函数名、参数或报错（如 recvfrom、seekg、GetMessage）...'
                    : '搜索工程流程或关键字（如 UDP、均值、OnComm、ADODB）...'
              }
              aria-label="在当前速查栏内搜索"
            />
            {searchQuery && (
              <button
                type="button"
                className="atlas-ref-clear-btn"
                aria-label="清空搜索关键字"
                onClick={() => setSearchQuery('')}
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
          <span className="atlas-ref-count">
            当前展示 <strong className="mono-num">{currentCount}</strong> 项
          </span>
        </div>

        {activeCategoryMeta && (
          <div className="atlas-group-callout">
            <strong>{activeCategoryMeta.label}：</strong>
            {activeCategoryMeta.description}
          </div>
        )}
      </div>

      {currentCount === 0 ? (
        <div className="atlas-ref-empty">
          <p>
            未找到匹配「{searchQuery || currentCategory}」的条目。
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={resetCurrentFilters}
          >
            清空筛选条件
          </button>
        </div>
      ) : (
        <div key={activeTab} className="atlas-fade-in">
          {activeTab === 'headers' && (
            <div className="atlas-ref-grid">
              {filteredHeaders.map((item) => {
                const cat = headerCatMap.get(item.category);
                const level = EXAM_LEVEL_META[item.examLevel];
                return (
                  <article
                    key={item.id}
                    id={`atlas-ref-item-${item.id}`}
                    className={`atlas-ref-card ${focusedItemId === item.id ? 'is-focused' : ''}`}
                  >
                    <div className="atlas-card-head">
                      <div className="atlas-card-tags">
                        <span className={`tag-pill mono-num ${level.cls}`}>{level.label}</span>
                        {cat && (
                          <span className={`atlas-track-pill ${accentClass(cat.accent)}`}>
                            <span className="atlas-track-dot" aria-hidden="true" />
                            {cat.shortLabel}
                          </span>
                        )}
                      </div>
                      <span className="atlas-ref-ppt mono-num">{item.pptRef}</span>
                    </div>

                    <h3 className="atlas-ref-code-title mono-num">{item.header}</h3>
                    {item.legacyAlias && (
                      <p className="atlas-ref-legacy">{item.legacyAlias}</p>
                    )}
                    <p className="atlas-ref-desc">{item.role}</p>

                    <div className="atlas-ref-chips" aria-label="核心内容">
                      {item.keyItems.map((sym) => (
                        <code key={sym} className="atlas-ref-chip mono-num">{sym}</code>
                      ))}
                    </div>

                    <div className="atlas-warn-strip">
                      <strong>考场注解：</strong>
                      {item.examNote}
                    </div>

                    <div className="atlas-link-row">
                      <Link to={item.studyPath} className="btn-ghost atlas-ref-link">
                        <BookOpen size={13} /> 对应精讲
                      </Link>
                      <Link to={item.quizPath} className="btn-ghost atlas-ref-link">
                        <ListChecks size={13} /> 去刷相关题
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === 'functions' && (
            <div className="atlas-ref-grid">
              {filteredFunctions.map((item) => {
                const cat = functionCatMap.get(item.category);
                const level = EXAM_LEVEL_META[item.examLevel];
                return (
                  <article
                    key={item.id}
                    id={`atlas-ref-item-${item.id}`}
                    className={`atlas-ref-card ${focusedItemId === item.id ? 'is-focused' : ''}`}
                  >
                    <div className="atlas-card-head">
                      <div className="atlas-card-tags">
                        <span className={`tag-pill mono-num ${level.cls}`}>{level.label}</span>
                        {cat && (
                          <span className={`atlas-track-pill ${accentClass(cat.accent)}`}>
                            <span className="atlas-track-dot" aria-hidden="true" />
                            {cat.shortLabel}
                          </span>
                        )}
                        <code className="atlas-ref-header-badge mono-num">{item.header}</code>
                      </div>
                      <span className="atlas-ref-ppt mono-num">{item.pptRef}</span>
                    </div>

                    <h3 className="atlas-ref-code-title">{item.name}</h3>
                    <div className="atlas-ref-sig mono-num">{item.signature}</div>
                    <p className="atlas-ref-desc">{item.summary}</p>

                    <dl className="atlas-ref-dl">
                      <div>
                        <dt>关键参数</dt>
                        <dd>{item.paramNote}</dd>
                      </div>
                      <div>
                        <dt>返回值 / 状态</dt>
                        <dd>{item.returnNote}</dd>
                      </div>
                    </dl>

                    <div className="atlas-warn-strip">
                      <strong>考场提醒：</strong>
                      {item.examTip}
                    </div>

                    <div className="atlas-link-row">
                      <Link to={item.studyPath} className="btn-ghost atlas-ref-link">
                        <BookOpen size={13} /> 对应精讲
                      </Link>
                      <Link to={item.quizPath} className="btn-ghost atlas-ref-link">
                        <ListChecks size={13} /> 去刷相关题
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === 'workflows' && (
            <div className="atlas-ref-workflow-list">
              {filteredWorkflows.map((item) => {
                const cat = workflowCatMap.get(item.category);
                const level = EXAM_LEVEL_META[item.examLevel];
                return (
                  <article
                    key={item.id}
                    id={`atlas-ref-item-${item.id}`}
                    className={`atlas-ref-workflow-card ${focusedItemId === item.id ? 'is-focused' : ''}`}
                  >
                    <div className="atlas-card-head">
                      <div className="atlas-card-tags">
                        <span className="tag-pill mono-num">{String(item.order).padStart(2, '0')}</span>
                        <span className={`tag-pill mono-num ${level.cls}`}>{level.label}</span>
                        {cat && (
                          <span className={`atlas-track-pill ${accentClass(cat.accent)}`}>
                            <span className="atlas-track-dot" aria-hidden="true" />
                            {cat.shortLabel}
                          </span>
                        )}
                        {item.headers.map((h) => (
                          <code key={h} className="atlas-ref-header-badge mono-num">{h}</code>
                        ))}
                      </div>
                      <span className="atlas-ref-ppt mono-num">{item.pptRef}</span>
                    </div>

                    <h3 className="atlas-ref-workflow-title">{item.title}</h3>
                    <p className="atlas-ref-desc">{item.scenario}</p>

                    <div className="atlas-flow-steps" aria-label="关键步骤顺序">
                      {item.steps.map((step, idx) => (
                        <span key={step} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span className="atlas-flow-chip">{step}</span>
                          {idx < item.steps.length - 1 && (
                            <span className="atlas-flow-arrow" aria-hidden="true">→</span>
                          )}
                        </span>
                      ))}
                    </div>

                    <div className="atlas-ref-scope-grid">
                      <div className="atlas-ref-scope is-must">
                        <strong>必写得分核心</strong>
                        <span>{item.mustWrite}</span>
                      </div>
                      <div className="atlas-ref-scope is-omit">
                        <strong>可简略 / 注释带过</strong>
                        <span>{item.canOmit}</span>
                      </div>
                    </div>

                    <InteractiveWorkflowCode
                      scopeId={item.id}
                      code={item.code}
                      language={item.language}
                      title={item.codeTitle}
                      onJumpToRef={onJumpToRef}
                    />

                    <div className="atlas-link-row">
                      <Link to={item.studyPath} className="btn-ghost atlas-ref-link">
                        <BookOpen size={13} /> 对应精讲
                      </Link>
                      <Link to={item.quizPath} className="btn-ghost atlas-ref-link">
                        <ListChecks size={13} /> 去刷相关题
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
