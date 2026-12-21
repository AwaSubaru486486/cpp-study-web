import { describe, expect, it } from 'vitest';
import {
  ATLAS_CONTRAST_CARDS, ATLAS_EDGES, ATLAS_ERROR_GROUPS, ATLAS_NODES, ATLAS_TRACKS, ATLAS_VIZ_LIST,
  ENGINEERING_QUICK_CARDS, EXAM_RUBRIC_PARTS, EXAM_STRATEGY_CARDS,
} from '../src/data/atlas';
import atlasSource from '../src/data/atlas.ts?raw';
import { getChapterCatalogEntry } from '../src/data/chapterCatalog';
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

  it('全量源码无个人日期、私人表述或 HTML 实体', () => {
    expect(atlasSource).not.toMatch(/(?:19|20)\d{2}[-/.年]|\b(?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01])\b/);
    expect(atlasSource).not.toMatch(/用户|历史原话|私人原话|我不熟|我忘了|聊天记录|ChatGPT|GPT/i);
    expect(atlasSource).not.toMatch(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/i);
  });
});
