import type { CodingCategory, CodingQuestion, QuestionSourceTag } from '../../types';

export const SOURCE_TAG_META: Record<
  QuestionSourceTag,
  { label: string; badgeClass: string }
> = {
  'ppt-original': { label: 'PPT 原题', badgeClass: 'is-accent' },
  'exam-variant': { label: '高频变式', badgeClass: '' },
  homework: { label: '平时作业', badgeClass: 'is-accent' },
  'past-exam': { label: '历年真题', badgeClass: 'is-danger' },
};

export const CODING_CATEGORY_LABEL: Record<CodingCategory, string> = {
  programming: '基础编程题',
  'read-output': '读程序写输出',
  design: '工程设计题（20 分）',
  comprehensive: '工程综合题（30 分）',
};

const SQL_KEYWORD_RE = /\b(SELECT|CREATE\s+TABLE|INSERT\s+INTO|UPDATE\b.*\bSET|DELETE\s+FROM)\b/i;

export function isSqlModelAnswer(question: CodingQuestion): boolean {
  return (
    question.chapterId === 'ch12' &&
    question.codingCategory !== 'comprehensive' &&
    (SQL_KEYWORD_RE.test(question.modelAnswer) || question.modelAnswer.trimStart().startsWith('--'))
  );
}
