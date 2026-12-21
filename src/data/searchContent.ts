import { searchAllContent, type SearchableAtlasItem } from '../engine/search';
import { ATLAS_CONTRAST_CARDS, ATLAS_NODES } from './atlas';
import { ATLAS_FUNCTIONS, ATLAS_HEADERS, ATLAS_WORKFLOWS } from './atlasReference';
import { CHAPTERS } from './chapters';
import { LABS_META } from './labsMeta';
import { ALL_QUESTIONS, MOCK_PAPERS } from './questions';

const ATLAS_SEARCH_ITEMS: readonly SearchableAtlasItem[] = [
  ...ATLAS_NODES.map((node) => ({
    id: node.id,
    title: node.label,
    subtitle: '思维图谱 · 知识节点',
    snippet: node.summary,
    path: '/atlas?node=' + node.id,
    chapterId: node.chapterIds[0],
    keywords: [node.truth, node.examFocus, ...node.errorGroups],
  })),
  ...ATLAS_CONTRAST_CARDS.map((card) => ({
    id: card.id,
    title: card.title,
    subtitle: '思维图谱 · 误区对比',
    snippet: card.truth,
    path: '/atlas?card=' + card.id,
    chapterId: card.chapterIds[0],
    keywords: [card.misconception, card.anchor, card.examAngle, card.code, card.errorGroup],
  })),
  ...ATLAS_HEADERS.map((item) => ({
    id: item.id,
    title: item.header,
    subtitle: '思维图谱 · 头文件速查',
    snippet: item.role,
    path: '/atlas?ref=headers&refItem=' + item.id,
    chapterId: item.chapterId,
    keywords: [item.legacyAlias ?? '', item.examNote, item.pptRef, ...item.keyItems],
  })),
  ...ATLAS_FUNCTIONS.map((item) => ({
    id: item.id,
    title: item.name,
    subtitle: '思维图谱 · 函数速查',
    snippet: item.summary,
    path: '/atlas?ref=functions&refItem=' + item.id,
    chapterId: item.chapterId,
    keywords: [item.signature, item.header, item.paramNote, item.returnNote, item.examTip, item.pptRef],
  })),
  ...ATLAS_WORKFLOWS.map((item) => ({
    id: item.id,
    title: item.title,
    subtitle: '思维图谱 · 工程流程代码',
    snippet: item.scenario,
    path: '/atlas?ref=workflows&refItem=' + item.id,
    chapterId: item.chapterId,
    keywords: [item.mustWrite, item.canOmit, item.code, item.pptRef, ...item.headers, ...item.steps],
  })),
];

export function searchCourseContent(query: string) {
  return searchAllContent(query, CHAPTERS, ALL_QUESTIONS, LABS_META, MOCK_PAPERS, ATLAS_SEARCH_ITEMS);
}
