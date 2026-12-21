import { formatSectionHeading } from './format';
import type { Chapter, ContentBlock, LabId, MockExamPaper, QuizQuestion, SearchHit } from '../types';
import { getNormalizedQuestionFields, normalizeSearchText, searchTerms } from './quiz';

export interface SearchableLab {
  id: LabId;
  title: string;
  subtitle?: string;
  description?: string;
  examFocus?: string;
  guideLine?: string;
  chapterId?: SearchHit['chapterId'];
  pptRef?: string;
  path?: string;
}

export interface SearchableAtlasItem {
  id: string;
  title: string;
  subtitle: string;
  snippet: string;
  path: string;
  chapterId?: SearchHit['chapterId'];
  keywords?: readonly string[];
}

interface IndexedSearchDoc {
  hit: SearchHit;
  idNorm: string;
  titleNorm: string;
  refNorm: string;
  fields: readonly string[];
}

const EMPTY_LABS: readonly SearchableLab[] = [];
const EMPTY_MOCK_PAPERS: readonly MockExamPaper[] = [];
const EMPTY_ATLAS: readonly SearchableAtlasItem[] = [];

const searchIndexCache = new WeakMap<
  readonly Chapter[],
  WeakMap<
    readonly QuizQuestion[],
    WeakMap<
      readonly SearchableLab[],
      WeakMap<readonly MockExamPaper[], WeakMap<readonly SearchableAtlasItem[], readonly IndexedSearchDoc[]>>
    >
  >
>();

function blockFields(block: ContentBlock): string[] {
  switch (block.type) {
    case 'paragraph': return [block.text];
    case 'code': return [block.title ?? '', block.code, block.pptRef ?? ''];
    case 'list': return [block.title ?? '', ...block.items];
    case 'table': return [block.title ?? '', ...block.headers, ...block.rows.flat()];
    case 'trap': return [block.title, block.body, block.wrongCode ?? '', block.rightCode ?? ''];
    case 'flow': return [block.title, ...block.steps.flatMap(({ label, detail }) => [label, detail])];
  }
}

function buildSearchIndex(
  chapters: readonly Chapter[],
  questions: readonly QuizQuestion[],
  labs: readonly SearchableLab[],
  mockPapers: readonly MockExamPaper[],
  atlasItems: readonly SearchableAtlasItem[],
): readonly IndexedSearchDoc[] {
  const docs: IndexedSearchDoc[] = [];

  function register(hit: SearchHit, extraNormalized: readonly string[], extraRaw?: readonly string[]) {
    const idNorm = normalizeSearchText(hit.id);
    const titleNorm = normalizeSearchText(hit.title);
    const refNorm = normalizeSearchText(hit.pptRef ?? '');
    const baseFields = [
      idNorm,
      titleNorm,
      normalizeSearchText(hit.subtitle),
      normalizeSearchText(hit.snippet),
      refNorm,
    ];
    const normalizedExtras = extraRaw ? extraRaw.map(normalizeSearchText) : extraNormalized;
    docs.push({
      hit,
      idNorm,
      titleNorm,
      refNorm,
      fields: [...baseFields, ...normalizedExtras].filter(Boolean),
    });
  }

  for (const chapter of chapters) {
    const chapterPath = '/study/' + chapter.id;
    const pptRef = chapter.pptSources.map((source) => /^ppt\b/i.test(source) ? source : 'PPT ' + source).join('、');
    register(
      {
        kind: 'chapter', id: chapter.id, title: chapter.title, subtitle: chapter.subtitle,
        snippet: chapter.thesis, chapterId: chapter.id,
        path: chapter.sections[0] ? chapterPath + '/' + encodeURIComponent(chapter.sections[0].id) : chapterPath,
        pptRef,
      },
      [],
      [...chapter.coreQuestionTypes, ...chapter.checklist.map(({ statement }) => statement)],
    );

    for (const section of chapter.sections) {
      register(
        {
          kind: 'section', id: section.id, title: formatSectionHeading(chapter.order, section.order, section.title), subtitle: chapter.title,
          snippet: section.problemContext ?? section.analogy, chapterId: chapter.id,
          path: chapterPath + '/' + encodeURIComponent(section.id), pptRef,
        },
        [],
        [
          section.analogy, ...section.blocks.flatMap(blockFields),
          ...section.microExercises.flatMap(({ id, title, prompt, codeTemplate }) => [id, title, prompt, codeTemplate]),
        ],
      );
    }
  }

  for (const question of questions) {
    register(
      {
        kind: 'question', id: question.id, title: question.title,
        subtitle: question.type === 'choice' ? '选择题' : '编程大题', snippet: question.stem,
        chapterId: question.chapterId, path: '/quiz?question=' + encodeURIComponent(question.id), pptRef: question.pptRef,
      },
      getNormalizedQuestionFields(question),
    );
  }

  for (const lab of labs) {
    register(
      {
        kind: 'lab', id: lab.id, title: lab.title, subtitle: lab.subtitle ?? '交互实验室',
        snippet: lab.description ?? lab.guideLine ?? lab.subtitle ?? '', chapterId: lab.chapterId,
        path: lab.path ?? '/labs?lab=' + lab.id, pptRef: lab.pptRef,
      },
      [],
      [lab.examFocus ?? ''],
    );
  }

  for (const paper of mockPapers) {
    const breakdown = paper.sections
      ? `${paper.choiceIds.length} 选择 + ${paper.sections.programmingIds.length} 编程 + ${paper.sections.designIds.length} 设计 + ${paper.sections.comprehensiveIds.length} 综合`
      : `${paper.choiceIds.length} 选择 + ${paper.codingIds.length} 大题`;
    register(
      {
        kind: 'mock',
        id: paper.id,
        title: paper.title,
        subtitle: `模拟卷 · ${paper.durationMinutes} 分钟 · 满分 ${paper.totalPoints} 分`,
        snippet: paper.subtitle,
        path: '/mock?paper=' + encodeURIComponent(paper.id),
        pptRef: breakdown,
      },
      [],
      ['模拟卷', '模考', '全真模拟卷', ...paper.choiceIds, ...paper.codingIds],
    );
  }

  for (const { keywords, ...item } of atlasItems) {
    register({ ...item, kind: 'atlas' }, [], keywords);
  }

  return docs;
}

function getSearchIndex(
  chapters: readonly Chapter[],
  questions: readonly QuizQuestion[],
  labs: readonly SearchableLab[],
  mockPapers: readonly MockExamPaper[],
  atlasItems: readonly SearchableAtlasItem[],
): readonly IndexedSearchDoc[] {
  let byQuestions = searchIndexCache.get(chapters);
  if (!byQuestions) {
    byQuestions = new WeakMap();
    searchIndexCache.set(chapters, byQuestions);
  }
  let byLabs = byQuestions.get(questions);
  if (!byLabs) {
    byLabs = new WeakMap();
    byQuestions.set(questions, byLabs);
  }
  let byMocks = byLabs.get(labs);
  if (!byMocks) {
    byMocks = new WeakMap();
    byLabs.set(labs, byMocks);
  }
  let byAtlas = byMocks.get(mockPapers);
  if (!byAtlas) {
    byAtlas = new WeakMap();
    byMocks.set(mockPapers, byAtlas);
  }
  let docs = byAtlas.get(atlasItems);
  if (!docs) {
    docs = buildSearchIndex(chapters, questions, labs, mockPapers, atlasItems);
    byAtlas.set(atlasItems, docs);
  }
  return docs;
}

export function searchAllContent(
  query: string,
  chapters: readonly Chapter[],
  questions: readonly QuizQuestion[],
  labs: readonly SearchableLab[] = EMPTY_LABS,
  mockPapers: readonly MockExamPaper[] = EMPTY_MOCK_PAPERS,
  atlasItems: readonly SearchableAtlasItem[] = EMPTY_ATLAS,
): SearchHit[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return [];
  const normalizedQuery = terms.join(' ');
  const docs = getSearchIndex(chapters, questions, labs, mockPapers, atlasItems);
  const matches: { hit: SearchHit; rank: number }[] = [];

  for (let d = 0; d < docs.length; d++) {
    const doc = docs[d];
    const { fields } = doc;
    let allMatched = true;
    for (let t = 0; t < terms.length; t++) {
      const term = terms[t];
      let found = false;
      for (let f = 0; f < fields.length; f++) {
        if (fields[f].includes(term)) {
          found = true;
          break;
        }
      }
      if (!found) {
        allMatched = false;
        break;
      }
    }
    if (!allMatched) continue;

    const rank =
      Number(doc.idNorm === normalizedQuery) * 16 +
      Number(doc.titleNorm === normalizedQuery) * 8 +
      Number(doc.titleNorm.includes(normalizedQuery)) * 4 +
      Number(doc.refNorm.includes(normalizedQuery)) * 2 +
      Number(doc.idNorm.includes(normalizedQuery));
    matches.push({ hit: doc.hit, rank });
  }

  return matches
    .sort((a, b) => b.rank - a.rank || a.hit.id.localeCompare(b.hit.id))
    .map(({ hit }) => hit);
}
