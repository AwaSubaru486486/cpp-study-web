import { getMistakeBookStatus } from '../engine/quiz';
import type { ChapterId, QuestionProgressRecord } from '../types';

// Keep the question bank deferred. Catalog consistency tests check the IDs, order and counts.
export const QUESTION_IDS_BY_CHAPTER: Record<ChapterId, readonly string[]> = {
  ch01: [
    'ch01-q01', 'ch01-q02', 'ch01-q03', 'ch01-q04', 'ch01-q05', 'ch01-q06',
    'hw-ch01-q01', 'hw-ch01-q02', 'hw-ch01-q03', 'ch01-c01',
    'hw-ch01-c01', 'hw-ch01-c02', 'hw-ch01-c03', 'hw-ch01-c04', 'hw-ch01-c05', 'hw-ch01-c06', 'hw-ch01-c07',
    'hw-ch01-c08',
  ],
  ch02: [
    'ch02-q01', 'ch02-q02', 'ch02-q03', 'ch02-q04', 'ch02-q05', 'ch02-q06', 'hw-ch02-q01',
    'hw-ch02-q02', 'hw-ch02-q03', 'hw-ch02-q04', 'hw-ch02-q05',
    'ch02-c01', 'hw-ch02-c01', 'hw-ch02-c02', 'hw-ch02-c03', 'hw-ch02-c04', 'hw-ch02-c05', 'hw-ch02-c06',
    'hw-ch02-c07', 'hw-ch02-c08', 'exam-ch02-c08',
  ],
  ch03: [
    'ch03-q01', 'ch03-q02', 'ch03-q03', 'ch03-q04', 'ch03-q05', 'ch03-q06', 'hw-ch03-q01',
    'hw-ch03-q02', 'hw-ch03-q03', 'hw-ch03-q04',
    'ch03-c01', 'hw-ch03-c01', 'hw-ch03-c02', 'hw-ch03-c03', 'hw-ch03-c04', 'hw-ch03-c05', 'hw-ch03-c06',
    'hw-ch03-c07', 'hw-ch03-c08', 'hw-ch03-c09', 'hw-ch03-c10', 'exam-ch03-c01', 'exam-ch03-c02', 'exam-ch03-c03',
    'exam-ch03-c15', 'exam-ch03-c16',
  ],
  ch04: [
    'ch04-q01', 'ch04-q02', 'ch04-q03', 'ch04-q04', 'ch04-q05', 'ch04-q06', 'ch04-c01',
    'ch04-c02', 'hw-ch04-c01', 'hw-ch04-c02', 'hw-ch04-c03',
  ],
  ch05: [
    'ch05-q01', 'ch05-q02', 'ch05-q03', 'ch05-q04', 'ch05-q05', 'ch05-q06', 'hw-ch05-q01',
    'hw-ch05-q02', 'hw-ch05-q03', 'hw-ch05-q04', 'hw-ch05-q05', 'hw-ch05-q06',
    'hw-ch05-q07', 'hw-ch05-q08', 'hw-ch05-q09', 'hw-ch05-q10', 'ch05-c01', 'ch05-c02',
    'hw-ch05-c01', 'hw-ch05-c02', 'hw-ch05-c03', 'hw-ch05-c04', 'hw-ch05-c05', 'hw-ch05-c06', 'hw-ch05-c07',
    'exam-ch05-c04', 'exam-ch05-c05', 'exam-ch05-c17',
  ],
  ch06: [
    'ch06-q01', 'ch06-q02', 'ch06-q03', 'ch06-q04', 'ch06-q05', 'ch06-q06', 'ch06-c01',
    'hw-ch06-c01', 'hw-ch06-c02',
  ],
  ch07: [
    'ch07-q01', 'ch07-q02', 'ch07-q03', 'ch07-q04', 'ch07-q05', 'ch07-q06', 'hw-ch07-q01',
    'hw-ch07-q02',
    'ch07-c01', 'ch07-c02', 'hw-ch07-c01', 'hw-ch07-c02', 'hw-ch07-c03', 'hw-ch07-c04', 'hw-ch07-c05',
  ],
  ch08: [
    'ch08-q01', 'ch08-q02', 'ch08-q03', 'ch08-q04', 'ch08-q05', 'ch08-q06', 'ch08-q07',
    'hw-ch08-q01', 'hw-ch08-q02', 'hw-ch08-q03', 'hw-ch08-q04',
    'hw-ch08-q05', 'hw-ch08-q06', 'hw-ch08-q07', 'hw-ch08-q08', 'hw-ch08-q09',
    'ch08-c01', 'ch08-c02', 'hw-ch08-c01',
    'hw-ch08-c02', 'hw-ch08-c03', 'hw-ch08-c04', 'hw-ch08-c05', 'exam-ch08-c06', 'exam-ch08-c07', 'exam-ch08-c01',
    'exam-ch08-c02', 'exam-ch08-c03', 'exam-ch08-c04', 'exam-ch08-c05',
  ],
  ch09: [
    'ch09-q01', 'ch09-q02', 'ch09-q03', 'ch09-q04', 'ch09-q05', 'ch09-q06', 'hw-ch09-q01',
    'ch09-c01',
  ],
  ch10: [
    'ch10-q01', 'ch10-q02', 'ch10-q03', 'ch10-q04', 'ch10-q05', 'ch10-q06', 'ch10-c01',
  ],
  ch11: [
    'ch11-q01', 'ch11-q02', 'ch11-q03', 'ch11-q04', 'ch11-q05', 'ch11-q06', 'hw-ch11-q01',
    'hw-ch11-q02', 'hw-ch11-q03', 'hw-ch11-q04', 'ch11-c01',
  ],
  ch12: [
    'ch12-q01', 'ch12-q02', 'ch12-q03', 'ch12-q04', 'ch12-q05', 'ch12-q06', 'hw-ch12-q01',
    'hw-ch12-q02', 'hw-ch12-q03', 'hw-ch12-q04', 'ch12-c01', 'exam-ch12-c01', 'exam-ch12-c02', 'exam-ch12-c05',
  ],
};

export const VALID_QUESTION_ID_SET: ReadonlySet<string> = new Set(Object.values(QUESTION_IDS_BY_CHAPTER).flat());
export const TOTAL_QUESTION_COUNT = VALID_QUESTION_ID_SET.size;
export const PPT_ORIGINAL_QUESTION_COUNT = 62;
export const HOMEWORK_QUESTION_COUNT = [...VALID_QUESTION_ID_SET].filter((id) => id.startsWith('hw-')).length;
export const PAST_EXAM_QUESTION_COUNT = [...VALID_QUESTION_ID_SET].filter((id) => id.startsWith('exam-')).length;
export const EXAM_VARIANT_QUESTION_COUNT = TOTAL_QUESTION_COUNT - PPT_ORIGINAL_QUESTION_COUNT -
  HOMEWORK_QUESTION_COUNT - PAST_EXAM_QUESTION_COUNT;
export const MOCK_PAPER_COUNT = 3;

export const RELATED_QUESTION_IDS_BY_CHAPTER: Record<ChapterId, readonly string[]> = {
  ch01: [],
  ch02: [],
  ch03: [],
  ch04: ['exam-ch08-c04'],
  ch05: [
    'exam-ch08-c01', 'exam-ch08-c02', 'exam-ch08-c03', 'exam-ch08-c04',
    'exam-ch08-c05', 'exam-ch12-c01', 'exam-ch12-c02', 'exam-ch12-c05',
  ],
  ch06: ['exam-ch08-c01', 'exam-ch08-c02', 'exam-ch08-c03', 'exam-ch08-c04', 'exam-ch08-c05'],
  ch07: ['exam-ch08-c06', 'exam-ch08-c07'],
  ch08: ['exam-ch12-c01', 'exam-ch12-c02', 'exam-ch12-c05'],
  ch09: ['exam-ch08-c02', 'exam-ch12-c02'],
  ch10: ['exam-ch12-c01', 'exam-ch12-c05'],
  ch11: ['exam-ch12-c01', 'exam-ch12-c02', 'exam-ch12-c05'],
  ch12: [],
};

export interface ChapterQuestionBreakdown {
  primaryCount: number;
  courseCount: number;
  homeworkCount: number;
  pastExamCount: number;
  relatedCount: number;
  totalReachableCount: number;
}

export function getChapterQuestionBreakdown(chapterId: ChapterId): ChapterQuestionBreakdown {
  const primaryIds = QUESTION_IDS_BY_CHAPTER[chapterId];
  const homeworkCount = primaryIds.filter((id) => id.startsWith('hw-')).length;
  const pastExamCount = primaryIds.filter((id) => id.startsWith('exam-')).length;
  const courseCount = primaryIds.length - homeworkCount - pastExamCount;
  const relatedCount = RELATED_QUESTION_IDS_BY_CHAPTER[chapterId].length;
  return {
    primaryCount: primaryIds.length,
    courseCount,
    homeworkCount,
    pastExamCount,
    relatedCount,
    totalReachableCount: primaryIds.length + relatedCount,
  };
}

export function countCurrentMistakes(records: Record<string, QuestionProgressRecord>) {
  let count = 0;
  for (const [id, record] of Object.entries(records)) {
    if (VALID_QUESTION_ID_SET.has(id) && getMistakeBookStatus(record)) count++;
  }
  return count;
}
