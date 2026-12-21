import { ModuleTitle, type TitleSegment } from '../components/common/ModuleTitle';
import { SegmentedTabs } from '../components/common/SegmentedTabs';
import { ThemeSelect, type ThemeSelectOption } from '../components/common/ThemeSelect';
import { useRevealBatch } from '../utils/motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Filter, RotateCcw } from 'lucide-react';
import { ChoiceQuestionCard, CodingQuestionCard } from '../components/quiz';
import { CHAPTER_CATALOG, getChapterCatalogEntry } from '../data/chapterCatalog';
import { HOMEWORK_QUESTION_COUNT, PAST_EXAM_QUESTION_COUNT } from '../data/questionCatalog';
import { filterQuestions, getMistakeBookStatus } from '../engine';
import { useStudyStore } from '../store';
import type {
  ChapterId,
  CodingCategory,
  QuestionFilter,
  QuestionMasteryStatus,
  QuestionSourceTag,
  QuestionType,
} from '../types';

const PAGE_SIZE = 10;

const QUIZ_TOP_TABS = [
  { key: 'all', label: '全部' },
  { key: 'choice', label: '选择题' },
  { key: 'coding', label: '大题实战' },
  { key: 'homework', label: '平时作业' },
  { key: 'past-exam', label: '历年真题' },
] as const;

type QuizTopTab = (typeof QUIZ_TOP_TABS)[number]['key'];

const QUIZ_TITLE_SEGMENTS: TitleSegment[] = [
  { text: '闭卷题库与' },
  { text: '自测中心', em: true },
];

export function QuizHubPage({ bank }: { bank: typeof import('../data/questions') }) {
  const { ALL_QUESTIONS, CHOICE_QUESTIONS, CODING_QUESTIONS, getQuestionById } = bank;
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    state,
    recordChoiceAnswer,
    saveCodingDraft,
    recordCodingEvaluation,
    setQuestionStatus,
    resetQuestionAttempt,
    setMistakeBook,
  } = useStudyStore();

  const focusQuestionId = searchParams.get('question');
  const focusedQuestion = focusQuestionId
    ? getQuestionById(focusQuestionId)
    : undefined;

  const chapterParam = (searchParams.get('chapter') ?? 'all') as ChapterId | 'all';
  const typeParam = (searchParams.get('type') ?? 'all') as QuestionType | 'all';
  const categoryParam = (searchParams.get('category') ?? 'all') as CodingCategory | 'all';
  const sourceParam = (searchParams.get('source') ?? 'all') as QuestionSourceTag | 'all';
  const statusParam = (searchParams.get('status') ?? 'all') as QuestionMasteryStatus | 'all';
  const minStarsParam = Number(searchParams.get('stars') ?? 1) as 1 | 2 | 3 | 4 | 5;
  const searchQueryParam = searchParams.get('q') ?? '';

  const [page, setPage] = useState(1);

  const filter: QuestionFilter = useMemo(
    () => ({
      chapterId: chapterParam,
      type: typeParam,
      codingCategory: categoryParam,
      sourceTag: sourceParam,
      status: statusParam,
      minStars: [1, 2, 3, 4, 5].includes(minStarsParam) ? minStarsParam : 1,
      search: searchQueryParam,
    }),
    [chapterParam, typeParam, categoryParam, sourceParam, statusParam, minStarsParam, searchQueryParam]
  );

  const filteredQuestions = useMemo(
    () => filterQuestions(ALL_QUESTIONS, filter, state.questionRecords),
    [ALL_QUESTIONS, filter, state.questionRecords]
  );

  const chapterOptions = useMemo<ThemeSelectOption<ChapterId | 'all'>[]>(() => {
    const base = filterQuestions(ALL_QUESTIONS, { ...filter, chapterId: 'all' }, state.questionRecords);
    const counts = new Map<ChapterId, number>();
    for (const q of base) {
      counts.set(q.chapterId, (counts.get(q.chapterId) ?? 0) + 1);
      if (q.type === 'coding') {
        for (const rel of q.relatedChapters ?? []) {
          if (rel !== q.chapterId) counts.set(rel, (counts.get(rel) ?? 0) + 1);
        }
      }
    }
    return [
      { value: 'all', label: '全部 12 章', dotColor: 'var(--accent)', count: base.length },
      ...CHAPTER_CATALOG.map((ch) => ({
        value: ch.id,
        label: `第 ${String(ch.order).padStart(2, '0')} 章 · ${ch.title}`,
        dotColor: 'var(--muted)',
        count: counts.get(ch.id) ?? 0,
      })),
    ];
  }, [ALL_QUESTIONS, filter, state.questionRecords]);

  const sourceOptions = useMemo<ThemeSelectOption<QuestionSourceTag | 'all'>[]>(() => {
    const base = filterQuestions(ALL_QUESTIONS, { ...filter, sourceTag: 'all' }, state.questionRecords);
    const countOf = (tag: QuestionSourceTag) => base.filter((q) => q.sourceTag === tag).length;
    return [
      { value: 'all', label: '全部来源', dotColor: 'var(--accent)', count: base.length },
      { value: 'ppt-original', label: '仅 PPT 课件原题', dotColor: 'var(--swatch-indigo)', count: countOf('ppt-original') },
      { value: 'exam-variant', label: '仅期末高频变式', dotColor: 'var(--swatch-amber)', count: countOf('exam-variant') },
      { value: 'homework', label: '仅平时作业', dotColor: 'var(--swatch-pine)', count: countOf('homework') },
      { value: 'past-exam', label: '仅历年真题', dotColor: 'var(--swatch-vermilion)', count: countOf('past-exam') },
    ];
  }, [ALL_QUESTIONS, filter, state.questionRecords]);

  const categoryOptions = useMemo<ThemeSelectOption<CodingCategory | 'all'>[]>(() => {
    const base = filterQuestions(ALL_QUESTIONS, { ...filter, codingCategory: 'all' }, state.questionRecords);
    const countOf = (cat: CodingCategory) =>
      base.filter((q) => q.type === 'coding' && q.codingCategory === cat).length;
    return [
      { value: 'all', label: '全部大题细分', dotColor: 'var(--accent)', count: base.length },
      { value: 'programming', label: '基础编程题', dotColor: 'var(--swatch-indigo)', count: countOf('programming') },
      { value: 'read-output', label: '读程序写输出', dotColor: 'var(--swatch-pine)', count: countOf('read-output') },
      { value: 'design', label: '工程设计题（20 分）', dotColor: 'var(--swatch-amber)', count: countOf('design') },
      { value: 'comprehensive', label: '工程综合题（30 分）', dotColor: 'var(--swatch-vermilion)', count: countOf('comprehensive') },
    ];
  }, [ALL_QUESTIONS, filter, state.questionRecords]);

  const statusOptions = useMemo<ThemeSelectOption<QuestionMasteryStatus | 'all'>[]>(() => {
    const base = filterQuestions(ALL_QUESTIONS, { ...filter, status: 'all' }, state.questionRecords);
    const countOf = (st: QuestionMasteryStatus) =>
      base.filter((q) => {
        const recStatus = state.questionRecords[q.id]?.status;
        if (st === 'unseen') return !recStatus || recStatus === 'unseen';
        if (st === 'mistake') return getMistakeBookStatus(state.questionRecords[q.id]) === 'mistake';
        if (st === 'review') return getMistakeBookStatus(state.questionRecords[q.id]) === 'review';
        return recStatus === st;
      }).length;
    return [
      { value: 'all', label: '全部掌握状态', dotColor: 'var(--accent)', count: base.length },
      { value: 'unseen', label: '仅未作答', dotColor: 'var(--muted)', count: countOf('unseen') },
      { value: 'mistake', label: '错题本', dotColor: 'var(--danger)', count: countOf('mistake') },
      { value: 'review', label: '待复习', dotColor: 'var(--warn)', count: countOf('review') },
      { value: 'mastered', label: '已掌握', dotColor: 'var(--success)', count: countOf('mastered') },
    ];
  }, [ALL_QUESTIONS, filter, state.questionRecords]);

  const starOptions = useMemo<ThemeSelectOption<'1' | '3' | '4' | '5'>[]>(() => {
    const base = filterQuestions(ALL_QUESTIONS, { ...filter, minStars: 1 }, state.questionRecords);
    const countAtLeast = (min: number) => base.filter((q) => q.stars >= min).length;
    return [
      { value: '1', label: '全部星级 (≥1★)', dotColor: 'var(--accent)', count: countAtLeast(1) },
      { value: '3', label: '重点题目 (≥3★)', dotColor: 'var(--swatch-pine)', count: countAtLeast(3) },
      { value: '4', label: '核心必背 (≥4★)', dotColor: 'var(--swatch-amber)', count: countAtLeast(4) },
      { value: '5', label: '压轴必考 (5★)', dotColor: 'var(--swatch-vermilion)', count: countAtLeast(5) },
    ];
  }, [ALL_QUESTIONS, filter, state.questionRecords]);

  useEffect(() => {
    setPage(1);
  }, [chapterParam, typeParam, categoryParam, sourceParam, statusParam, minStarsParam, searchQueryParam]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageQuestions = filteredQuestions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const stats = useMemo(() => {
    let mastered = 0;
    let mistake = 0;
    let review = 0;
    for (const q of ALL_QUESTIONS) {
      const s = state.questionRecords[q.id]?.status;
      if (s === 'mastered') mastered++;
      else if (s === 'review') review++;
      if (getMistakeBookStatus(state.questionRecords[q.id])) mistake++;
    }
    return { mastered, mistake, review };
  }, [ALL_QUESTIONS, state.questionRecords]);

  const activeTab: QuizTopTab =
    typeParam === 'choice'
      ? 'choice'
      : sourceParam === 'homework'
        ? 'homework'
        : sourceParam === 'past-exam'
          ? 'past-exam'
          : typeParam === 'coding'
            ? 'coding'
            : 'all';

  const selectTopTab = (tab: QuizTopTab) => {
    const next = new URLSearchParams(searchParams);
    next.delete('question');
    next.delete('type');
    next.delete('source');
    if (tab === 'choice') {
      next.set('type', 'choice');
      next.delete('category');
    } else if (tab === 'coding') {
      next.set('type', 'coding');
    } else if (tab === 'homework') {
      next.set('source', 'homework');
    } else if (tab === 'past-exam') {
      next.set('source', 'past-exam');
    } else {
      next.delete('category');
    }
    setSearchParams(next);
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('question');
    if (key === 'category' && value !== 'all' && typeParam === 'choice') {
      next.set('type', 'coding');
    }
    if (!value || value === 'all' || (key === 'stars' && value === '1')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const pageRef = useRef<HTMLElement>(null);
  useRevealBatch(pageRef, ".quiz-card", [safePage, filter, focusedQuestion]);

  if (focusedQuestion) {
    const ch = getChapterCatalogEntry(focusedQuestion.chapterId);
    const firstSectionId = ch?.sections[0]?.id;
    return (
      <main className="page-measure">
        <div className="study-section-top">
          <button
            type="button"
            className="btn-secondary"
            style={{ minHeight: 34, padding: '6px 14px', fontSize: 13 }}
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete('question');
              setSearchParams(next);
            }}
          >
            <ArrowLeft size={14} /> 返回全部题库列表
          </button>

          {ch && firstSectionId && (
            <Link
              to={`/study/${ch.id}/${firstSectionId}`}
              className="btn-ghost"
              style={{ minHeight: 34, padding: '6px 12px', fontSize: 13 }}
            >
              <BookOpen size={14} /> 回到第 {ch.order} 章精读
            </Link>
          )}
        </div>

        <div className="sync-section-card">
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>
            精准定位题目 <code className="mono-num">{focusedQuestion.id}</code>（归属：第{' '}
            {ch?.order} 章 {ch?.title}）
          </div>
        </div>

        {focusedQuestion.type === 'choice' ? (
          <ChoiceQuestionCard
            key={focusedQuestion.id}
            question={focusedQuestion}
            record={state.questionRecords[focusedQuestion.id]}
            closedBookMode={state.closedBookMode}
            onAnswer={(idx) => recordChoiceAnswer(focusedQuestion, idx)}
            onSetStatus={(st) => setQuestionStatus(focusedQuestion.id, st)}
            onResetAttempt={() => resetQuestionAttempt(focusedQuestion.id)}
            onSetMistakeBook={(included) => setMistakeBook(focusedQuestion.id, included)}
          />
        ) : (
          <CodingQuestionCard
            key={focusedQuestion.id}
            question={focusedQuestion}
            record={state.questionRecords[focusedQuestion.id]}
            closedBookMode={state.closedBookMode}
            onSaveDraft={(draft) => saveCodingDraft(focusedQuestion.id, draft)}
            onEvaluate={(checkedIds, override) =>
              recordCodingEvaluation(focusedQuestion, checkedIds, override)
            }
            onSetStatus={(st) => setQuestionStatus(focusedQuestion.id, st)}
            onResetAttempt={() => resetQuestionAttempt(focusedQuestion.id)}
            onSetMistakeBook={(included) => setMistakeBook(focusedQuestion.id, included)}
          />
        )}
      </main>
    );
  }

  return (
    <main className="page-wide" ref={pageRef}>
      <div className="band-header">
        <div>
          <ModuleTitle
            variant="quiz"
            style={{ fontSize: 34, lineHeight: 1.25 }}
            segments={QUIZ_TITLE_SEGMENTS}
          />
          <p style={{ margin: '8px 0 0', color: 'var(--muted)', maxWidth: '68ch' }}>
            共收录 {ALL_QUESTIONS.length} 题（{CHOICE_QUESTIONS.length} 道选择 +{' '}
            {CODING_QUESTIONS.length} 道大题，含 {HOMEWORK_QUESTION_COUNT} 道平时作业与 {PAST_EXAM_QUESTION_COUNT} 道历年真题），所有课件、作业与真题均标明出处。配合顶栏「闭卷模式」先梳理思维流程，再手写与拆盲盒。
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="tag-pill is-success mono-num">已掌握 {stats.mastered}</span>
          <span className="tag-pill is-accent mono-num">待复习 {stats.review}</span>
          <span className="tag-pill is-danger mono-num">错题本 {stats.mistake}</span>
        </div>
      </div>

      <SegmentedTabs
        className="lab-tabs quiz-top-tabs"
        role="group"
        aria-label="按题型与题库分类筛选"
      >
        {QUIZ_TOP_TABS.map((tab) => (
          <button
            type="button"
            key={tab.key}
            className={`lab-tab-btn ${activeTab === tab.key ? 'is-active' : ''}`}
            aria-pressed={activeTab === tab.key}
            onClick={() => selectTopTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </SegmentedTabs>
      <section className="filter-bar" aria-label="多维题库筛选">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 13.5 }}>
          <Filter size={15} />
          <span>筛选：</span>
        </div>

        <ThemeSelect
          value={chapterParam}
          options={chapterOptions}
          ariaLabel="按章节筛选"
          menuMinWidth={280}
          onChange={(next) => updateParam('chapter', next)}
        />

        <ThemeSelect
          value={sourceParam}
          options={sourceOptions}
          ariaLabel="按题目来源筛选"
          menuMinWidth={200}
          onChange={(next) => updateParam('source', next)}
        />

        <ThemeSelect
          value={categoryParam}
          options={categoryOptions}
          ariaLabel="按大题题型细分筛选"
          menuMinWidth={210}
          onChange={(next) => updateParam('category', next)}
        />

        <ThemeSelect
          value={statusParam}
          options={statusOptions}
          ariaLabel="按掌握状态筛选"
          menuMinWidth={190}
          onChange={(next) => updateParam('status', next)}
        />

        <ThemeSelect
          value={String(filter.minStars ?? 1) as '1' | '3' | '4' | '5'}
          options={starOptions}
          ariaLabel="按重要度筛选"
          menuMinWidth={196}
          onChange={(next) => updateParam('stars', next)}
        />

        <input
          type="search"
          className="text-input"
          style={{ flex: '1 1 200px' }}
          value={searchQueryParam}
          placeholder="搜关键词 / 题号 / PPT 页码..."
          aria-label="题库关键词过滤"
          onChange={(e) => updateParam('q', e.target.value)}
        />

        <button
          type="button"
          className="btn-ghost"
          style={{ minHeight: 36, padding: '6px 12px', fontSize: 13 }}
          onClick={resetFilters}
        >
          <RotateCcw size={13} /> 重置筛选
        </button>
      </section>

      <div style={{ marginBottom: 14, fontSize: 13.5, color: 'var(--muted)' }}>
        当前命中 <strong className="mono-num">{filteredQuestions.length}</strong> 题
        {totalPages > 1 && (
          <span>
            （第 {safePage} / {totalPages} 页，每页 {PAGE_SIZE} 题）
          </span>
        )}
      </div>

      {pageQuestions.length === 0 ? (
        <div className="empty-state-card">
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>当前筛选条件下没有匹配题目</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            尝试放宽章节、星级或关键词过滤，或者先重置全部条件查看完整 {ALL_QUESTIONS.length} 题。
          </p>
          <button type="button" className="btn-primary" onClick={resetFilters}>
            查看全部题库
          </button>
        </div>
      ) : (
        <>
          {pageQuestions.map((question) =>
            question.type === 'choice' ? (
              <ChoiceQuestionCard
                key={question.id}
                question={question}
                record={state.questionRecords[question.id]}
                closedBookMode={state.closedBookMode}
                onAnswer={(idx) => recordChoiceAnswer(question, idx)}
                onSetStatus={(st) => setQuestionStatus(question.id, st)}
                onResetAttempt={() => resetQuestionAttempt(question.id)}
                onSetMistakeBook={(included) => setMistakeBook(question.id, included)}
              />
            ) : (
              <CodingQuestionCard
                key={question.id}
                question={question}
                record={state.questionRecords[question.id]}
                closedBookMode={state.closedBookMode}
                onSaveDraft={(draft) => saveCodingDraft(question.id, draft)}
                onEvaluate={(checkedIds, override) =>
                  recordCodingEvaluation(question, checkedIds, override)
                }
                onSetStatus={(st) => setQuestionStatus(question.id, st)}
                onResetAttempt={() => resetQuestionAttempt(question.id)}
                onSetMistakeBook={(included) => setMistakeBook(question.id, included)}
              />
            )
          )}

          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                marginTop: 24,
              }}
            >
              <button
                type="button"
                className="btn-secondary"
                disabled={safePage <= 1}
                onClick={() => {
                  const reduced =
                    typeof window !== 'undefined' &&
                    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
                }}
              >
                上一页
              </button>
              <span className="mono-num" style={{ fontSize: 14, color: 'var(--muted)' }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="btn-secondary"
                disabled={safePage >= totalPages}
                onClick={() => {
                  const reduced =
                    typeof window !== 'undefined' &&
                    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
                }}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
