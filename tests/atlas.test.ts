import { describe, expect, it } from 'vitest';
import {
  ATLAS_CONTRAST_CARDS, ATLAS_EDGES, ATLAS_ERROR_GROUPS, ATLAS_NODES, ATLAS_TRACKS, ATLAS_VIZ_LIST,
  ENGINEERING_QUICK_CARDS, EXAM_RUBRIC_PARTS, EXAM_STRATEGY_CARDS,
} from '../src/data/atlas';
import atlasSource from '../src/data/atlas.ts?raw';
import { getChapterCatalogEntry } from '../src/data/chapterCatalog';
import {
  ATLAS_FUNCTION_CATEGORIES,
  ATLAS_FUNCTIONS,
  ATLAS_HEADER_CATEGORIES,
  ATLAS_HEADERS,
  ATLAS_WORKFLOW_CATEGORIES,
  ATLAS_WORKFLOWS,
} from '../src/data/atlasReference';
import atlasReferenceSource from '../src/data/atlasReference.ts?raw';
import { EXAM_CODE_SYMBOLS } from '../src/data/atlasCodeSymbols';
import atlasCodeSymbolsSource from '../src/data/atlasCodeSymbols.ts?raw';
import { searchCourseContent } from '../src/data/searchContent';
import { QUESTION_IDS_BY_CHAPTER, VALID_QUESTION_ID_SET } from '../src/data/questionCatalog';
import type { ChapterId } from '../src/types';

function expectValidPaths(studyPath: string, quizPath: string, chapterIds: readonly ChapterId[]) {
  expect(chapterIds.length).toBeGreaterThan(0);
  expect(new Set(chapterIds).size).toBe(chapterIds.length);
  for (const id of chapterIds) expect(getChapterCatalogEntry(id), id).toBeDefined();

  const study = /^\/study\/(ch\d{2})(?:\/([^/?#]+))?$/.exec(studyPath);
  if (!study) throw new Error('非法学习路径 ' + studyPath);
  const chapter = getChapterCatalogEntry(study[1]);
  if (!chapter) throw new Error('学习路径章节不存在 ' + studyPath);
  expect(chapterIds).toContain(chapter.id);
  if (study[2]) expect(chapter.sections.some(({ id }) => id === study[2]), studyPath).toBe(true);

  const quiz = /^\/quiz\?(chapter|question)=([^&#]+)$/.exec(quizPath);
  if (!quiz) throw new Error('非法练习路径 ' + quizPath);
  if (quiz[1] === 'chapter') {
    expect(getChapterCatalogEntry(quiz[2]), quizPath).toBeDefined();
    expect(chapterIds).toContain(quiz[2]);
  } else {
    expect(VALID_QUESTION_ID_SET.has(quiz[2]), quizPath).toBe(true);
    expect(chapterIds.some((id) => QUESTION_IDS_BY_CHAPTER[id].includes(quiz[2])), quizPath).toBe(true);
  }
}

describe('思维图谱数据', () => {
  it('四条主脉各有四列，边有唯一且有效的端点，并覆盖两种关系', () => {
    expect(ATLAS_TRACKS.map(({ id, accent }) => [id, accent])).toEqual([
      ['memory', 'indigo'], ['object', 'vermilion'], ['poly', 'pine'], ['io-app', 'amber'],
    ]);
    expect(ATLAS_TRACKS.map(({ order }) => order)).toEqual([1, 2, 3, 4]);
    expect(ATLAS_NODES).toHaveLength(16);
    const nodeIds = new Set(ATLAS_NODES.map(({ id }) => id));
    expect(nodeIds.size).toBe(ATLAS_NODES.length);
    for (const { id } of ATLAS_TRACKS) {
      expect(ATLAS_NODES.filter(({ trackId }) => trackId === id).map(({ col }) => col).sort())
        .toEqual([0, 1, 2, 3]);
    }
    expect(ATLAS_EDGES.length).toBeGreaterThanOrEqual(18);
    expect(new Set(ATLAS_EDGES.map(({ from, to }) => from + '/' + to)).size).toBe(ATLAS_EDGES.length);
    expect(new Set(ATLAS_EDGES.map(({ kind }) => kind))).toEqual(new Set(['prerequisite', 'cross-chapter']));
    for (const { from, to, note } of ATLAS_EDGES) {
      expect(nodeIds.has(from), from).toBe(true);
      expect(nodeIds.has(to), to).toBe(true);
      expect(from).not.toBe(to);
      expect(note.trim()).not.toBe('');
    }
  });

  it('节点、卡片、微剧场和工程速览使用真实的章节、小节及题目', () => {
    for (const item of [...ATLAS_NODES, ...ATLAS_CONTRAST_CARDS]) {
      expectValidPaths(item.studyPath, item.quizPath, item.chapterIds);
    }
    for (const item of ATLAS_VIZ_LIST) {
      expectValidPaths(item.relatedStudyPath, item.relatedQuizPath, item.chapterIds);
    }
    for (const item of ENGINEERING_QUICK_CARDS) {
      expectValidPaths(item.studyPath, item.quizPath, [item.chapterId]);
    }
    expect(ENGINEERING_QUICK_CARDS.map(({ chapterId }) => chapterId)).toEqual(['ch12', 'ch10', 'ch11', 'ch12']);
  });

  it('六个微剧场、九组错因及引用完整，卡片含精简的带注释 C++', () => {
    expect(ATLAS_VIZ_LIST.map(({ id }) => id)).toEqual([
      'callback-flow', 'ctor-chain', 'const-friend', 'operator-expand', 'poly-matrix', 'file-stream',
    ]);
    expect(ATLAS_VIZ_LIST.map(({ order }) => order)).toEqual([1, 2, 3, 4, 5, 6]);
    const groups = ATLAS_ERROR_GROUPS.map(({ id }) => id);
    expect(groups).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9']);
    expect(ATLAS_CONTRAST_CARDS.length).toBeGreaterThanOrEqual(24);
    expect(ATLAS_CONTRAST_CARDS.length).toBeLessThanOrEqual(27);
    expect(new Set(ATLAS_CONTRAST_CARDS.map(({ id }) => id)).size).toBe(ATLAS_CONTRAST_CARDS.length);
    expect(new Set(ATLAS_CONTRAST_CARDS.map(({ errorGroup }) => errorGroup))).toEqual(new Set(groups));
    for (const { vizId } of [...ATLAS_NODES, ...ATLAS_CONTRAST_CARDS]) {
      if (vizId) expect(ATLAS_VIZ_LIST.some(({ id }) => id === vizId), vizId).toBe(true);
    }
    for (const { code, id } of ATLAS_CONTRAST_CARDS) {
      const lines = code.trim().split('\n').length;
      expect(lines, id).toBeGreaterThanOrEqual(3);
      expect(lines, id).toBeLessThanOrEqual(12);
      expect(code, id).toMatch(/\/\/\s*\S/);
    }
  });

  it('综合题五个采分部分按顺序合计 30 分，四种题型配分完整', () => {
    expect(EXAM_RUBRIC_PARTS.map(({ order }) => order)).toEqual([1, 2, 3, 4, 5]);
    expect(EXAM_RUBRIC_PARTS.map(({ points }) => points)).toEqual([5, 7, 7, 7, 4]);
    expect(EXAM_RUBRIC_PARTS.reduce((sum, { points }) => sum + points, 0)).toBe(30);
    expect(EXAM_STRATEGY_CARDS.map(({ pointsLabel }) => pointsLabel)).toEqual(['20 分', '30 分', '20 分', '30 分']);
  });

  it('综合题五个部分均配齐三色分组、无重叠行号与有效关键词', () => {
    for (const part of EXAM_RUBRIC_PARTS) {
      expect(part.skeletonCode.includes('\0'), part.id).toBe(false);
      expect(part.codeGroups, part.id).toHaveLength(3);
      const groups = part.codeGroups!;
      expect(groups.map((g) => g.pointIndex), part.id).toEqual([1, 2, 3]);
      expect(new Set(groups.map((g) => g.accent)), part.id).toEqual(new Set(['indigo', 'vermilion', 'pine']));

      const lines = part.skeletonCode.split('\n');
      const seenLines = new Set<number>();
      for (const group of groups) {
        expect(group.label.trim(), `${part.id}-${group.pointIndex}`).not.toBe('');
        expect(group.lines.length, `${part.id}-${group.pointIndex}`).toBeGreaterThan(0);
        for (const ln of group.lines) {
          expect(ln, `${part.id} line ${ln}`).toBeGreaterThanOrEqual(1);
          expect(ln, `${part.id} line ${ln}`).toBeLessThanOrEqual(lines.length);
          expect(seenLines.has(ln), `${part.id} duplicate line ${ln}`).toBe(false);
          seenLines.add(ln);
        }
        const groupText = group.lines.map((ln) => lines[ln - 1]).join('\n');
        for (const tok of group.keyTokens) {
          expect(groupText.includes(tok), `${part.id} missing keyToken "${tok}"`).toBe(true);
        }
      }

      for (const tok of part.paramTokens ?? []) {
        expect(part.skeletonCode.includes(tok), `${part.id} missing paramToken "${tok}"`).toBe(true);
      }
    }

    const filePart = EXAM_RUBRIC_PARTS.find((p) => p.id === 'file-analysis');
    expect(filePart?.skeletonCode.includes("'\\n'")).toBe(true);
  });

  it('VS Quick Info 符号词典覆盖全部五个部分，引用合法且无禁词与日期', () => {
    expect(new Set(EXAM_CODE_SYMBOLS.map((s) => s.id)).size).toBe(EXAM_CODE_SYMBOLS.length);
    const validRefIds = new Set(
      [...ATLAS_HEADERS, ...ATLAS_FUNCTIONS, ...ATLAS_WORKFLOWS].map((x) => x.id),
    );
    for (const sym of EXAM_CODE_SYMBOLS) {
      expect(sym.signature.trim(), sym.id).not.toBe('');
      expect(sym.owner.trim(), sym.id).not.toBe('');
      if (sym.refItemId) {
        expect(validRefIds.has(sym.refItemId), `${sym.id} -> ${sym.refItemId}`).toBe(true);
      }
    }
    for (const part of EXAM_RUBRIC_PARTS) {
      const matched = EXAM_CODE_SYMBOLS.filter((sym) => {
        if (sym.partIds && !sym.partIds.includes(part.id)) return false;
        return part.skeletonCode.includes(sym.token);
      });
      expect(matched.length, part.id).toBeGreaterThanOrEqual(6);
    }
    for (const wf of ATLAS_WORKFLOWS) {
      const matched = EXAM_CODE_SYMBOLS.filter((sym) => {
        if (sym.partIds && !sym.partIds.includes(wf.id)) return false;
        return wf.code.includes(sym.token);
      });
      expect(matched.length, wf.id).toBeGreaterThanOrEqual(8);
    }
    expect(atlasCodeSymbolsSource).not.toMatch(/(?:19|20)\d{2}[-/.年]|\b(?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01])\b/);
    expect(atlasCodeSymbolsSource).not.toMatch(/用户|历史原话|私人原话|我不熟|我忘了|聊天记录|ChatGPT|GPT/i);
    expect(atlasCodeSymbolsSource).not.toMatch(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/i);
    expect(atlasCodeSymbolsSource).not.toMatch(/值得注意的是|一般来说|通常情况下|某种程度上|从严格意义上讲|并非绝对|视具体情况而定/);
  });

  it('全量源码无个人日期、私人表述或 HTML 实体', () => {
    expect(atlasSource).not.toMatch(/(?:19|20)\d{2}[-/.年]|\b(?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01])\b/);
    expect(atlasSource).not.toMatch(/用户|历史原话|私人原话|我不熟|我忘了|聊天记录|ChatGPT|GPT/i);
    expect(atlasSource).not.toMatch(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/i);
  });
});

describe('思维图谱 05 速查板块数据与搜索', () => {
  it('头文件、重要函数与工程流程分类完整、ID 唯一且路径真实有效', () => {
    expect(ATLAS_HEADER_CATEGORIES).toHaveLength(6);
    expect(ATLAS_FUNCTION_CATEGORIES).toHaveLength(6);
    expect(ATLAS_WORKFLOW_CATEGORIES).toHaveLength(5);
    expect(ATLAS_HEADERS.length).toBeGreaterThanOrEqual(20);
    expect(ATLAS_FUNCTIONS.length).toBeGreaterThanOrEqual(28);
    expect(ATLAS_WORKFLOWS).toHaveLength(9);

    const headerCats = new Set(ATLAS_HEADER_CATEGORIES.map((c) => c.id));
    const funcCats = new Set(ATLAS_FUNCTION_CATEGORIES.map((c) => c.id));
    const wfCats = new Set(ATLAS_WORKFLOW_CATEGORIES.map((c) => c.id));
    const allIds = [...ATLAS_HEADERS, ...ATLAS_FUNCTIONS, ...ATLAS_WORKFLOWS].map((x) => x.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    for (const item of ATLAS_HEADERS) {
      expect(item.id.startsWith('hdr-'), item.id).toBe(true);
      expect(headerCats.has(item.category), item.id).toBe(true);
      expect(item.keyItems.length, item.id).toBeGreaterThan(0);
      expectValidPaths(item.studyPath, item.quizPath, [item.chapterId]);
    }
    for (const item of ATLAS_FUNCTIONS) {
      expect(item.id.startsWith('fn-'), item.id).toBe(true);
      expect(funcCats.has(item.category), item.id).toBe(true);
      expect(item.signature.trim(), item.id).not.toBe('');
      expectValidPaths(item.studyPath, item.quizPath, [item.chapterId]);
    }
    for (const item of ATLAS_WORKFLOWS) {
      expect(item.id.startsWith('wf-'), item.id).toBe(true);
      expect(wfCats.has(item.category), item.id).toBe(true);
      expect(item.steps.length, item.id).toBeGreaterThanOrEqual(4);
      expect(item.code.includes('\0'), item.id).toBe(false);
      expectValidPaths(item.studyPath, item.quizPath, [item.chapterId]);
    }
  });

  it('速查源码无个人日期、私人表述、HTML 实体与禁用套话', () => {
    expect(atlasReferenceSource).not.toMatch(/(?:19|20)\d{2}[-/.年]|\b(?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01])\b/);
    expect(atlasReferenceSource).not.toMatch(/用户|历史原话|私人原话|我不熟|我忘了|聊天记录|ChatGPT|GPT/i);
    expect(atlasReferenceSource).not.toMatch(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/i);
    expect(atlasReferenceSource).not.toMatch(/值得注意的是|一般来说|通常情况下|某种程度上|从严格意义上讲|并非绝对|视具体情况而定/);
  });

  it('全局搜索可直达速查板块中的头文件、函数与工程流程', () => {
    const cases: Array<[string, string]> = [
      ['<fstream>', '/atlas?ref=headers&refItem=hdr-fstream'],
      ['recvfrom', '/atlas?ref=functions&refItem=fn-sendto-recvfrom'],
      ['GetMessage', '/atlas?ref=functions&refItem=fn-win-getmessage'],
      ['ADODB', '/atlas?ref=workflows&refItem=wf-db-ado-sql'],
    ];
    for (const [query, expectedPath] of cases) {
      const hits = searchCourseContent(query);
      expect(
        hits.some((h) => h.path === expectedPath),
        `query=${query} expected=${expectedPath}`,
      ).toBe(true);
    }
  });
});
