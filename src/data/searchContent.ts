import { searchAllContent } from '../engine/search';
import { CHAPTERS } from './chapters';
import { LABS_META } from './labsMeta';
import { ALL_QUESTIONS, MOCK_PAPERS } from './questions';

export function searchCourseContent(query: string) {
  return searchAllContent(query, CHAPTERS, ALL_QUESTIONS, LABS_META, MOCK_PAPERS);
}
