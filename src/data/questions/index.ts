import type { ChapterId, MockExamPaper, QuizQuestion } from '../../types';
import { CHOICE_QUESTIONS as ORIGINAL_CHOICE_QUESTIONS } from './choice';
import { CODING_QUESTIONS as ORIGINAL_CODING_QUESTIONS } from './coding';
import { HOMEWORK_CHOICES, HOMEWORK_CODINGS } from './homework';
import { PAST_EXAM_CODINGS } from './pastExam';

export const CHOICE_QUESTIONS = [...ORIGINAL_CHOICE_QUESTIONS, ...HOMEWORK_CHOICES];
export const CODING_QUESTIONS = [...ORIGINAL_CODING_QUESTIONS, ...HOMEWORK_CODINGS, ...PAST_EXAM_CODINGS];

export const ALL_QUESTIONS: QuizQuestion[] = [...CHOICE_QUESTIONS, ...CODING_QUESTIONS];

const mockBlueprints = [
  {
    id: 'mock-1', title: '全真模拟卷一', subtitle: '图书资源管理与智慧农业 WSN',
    choiceIds: [
      'ch01-q02', 'ch02-q03', 'ch03-q01', 'ch04-q02', 'ch05-q02',
      'ch06-q03', 'ch08-q03', 'ch10-q01', 'ch11-q02', 'ch12-q03',
    ],
    sections: {
      programmingIds: ['exam-ch03-c01', 'exam-ch05-c05', 'exam-ch08-c06'],
      designIds: ['exam-ch08-c01'],
      comprehensiveIds: ['exam-ch12-c01'],
    },
  },
  {
    id: 'mock-2', title: '全真模拟卷二', subtitle: '传感器节点管理与智慧病房监控',
    choiceIds: [
      'ch01-q06', 'ch02-q06', 'ch03-q03', 'ch04-q06', 'ch05-q04',
      'ch07-q04', 'ch08-q06', 'ch09-q05', 'ch11-q04', 'ch12-q01',
    ],
    sections: {
      programmingIds: ['exam-ch03-c03', 'exam-ch05-c04', 'exam-ch08-c07'],
      designIds: ['exam-ch08-c04'],
      comprehensiveIds: ['exam-ch12-c02'],
    },
  },
  {
    id: 'mock-3', title: '全真模拟卷三', subtitle: '工程质量控制与智能交通信号配时',
    choiceIds: [
      'ch01-q05', 'hw-ch02-q01', 'hw-ch03-q01', 'hw-ch05-q01', 'hw-ch07-q01',
      'hw-ch08-q03', 'hw-ch09-q01', 'hw-ch11-q01', 'hw-ch11-q02', 'hw-ch12-q01',
    ],
    sections: {
      programmingIds: ['exam-ch03-c16', 'exam-ch05-c17', 'hw-ch08-c03'],
      designIds: ['exam-ch08-c03'],
      comprehensiveIds: ['exam-ch12-c05'],
    },
  },
];

export const MOCK_PAPERS: MockExamPaper[] = mockBlueprints.map((paper) => ({
  ...paper,
  durationMinutes: 120,
  totalPoints: 100,
  choicePointsEach: 2,
  codingIds: [...paper.sections.programmingIds, ...paper.sections.designIds, ...paper.sections.comprehensiveIds],
}));

const questionsById = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));
const papersById = new Map(MOCK_PAPERS.map((paper) => [paper.id, paper]));

export function getQuestionById(id: string): QuizQuestion | undefined {
  return questionsById.get(id);
}

export function getQuestionsByChapter(chapterId: ChapterId): QuizQuestion[] {
  return ALL_QUESTIONS.filter((question) => question.chapterId === chapterId);
}

export function getMockPaperById(id: string): MockExamPaper | undefined {
  return papersById.get(id);
}
