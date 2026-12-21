import { searchAllContent, type SearchableAtlasItem } from '../engine/search';
import { ATLAS_CONTRAST_CARDS, ATLAS_NODES } from './atlas';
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
];

export function searchCourseContent(query: string) {
  return searchAllContent(query, CHAPTERS, ALL_QUESTIONS, LABS_META, MOCK_PAPERS, ATLAS_SEARCH_ITEMS);
}
