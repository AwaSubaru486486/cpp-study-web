import { describe, expect, it } from 'vitest';
import {
  ALL_QUESTIONS, CHOICE_QUESTIONS, CODING_QUESTIONS, getMockPaperById, getQuestionById,
  getQuestionsByChapter, MOCK_PAPERS,
} from '../src/data/questions';
import { CHOICE_QUESTIONS as ORIGINAL_CHOICE_QUESTIONS } from '../src/data/questions/choice';
import { CODING_QUESTIONS as ORIGINAL_CODING_QUESTIONS } from '../src/data/questions/coding';
import { ROADMAP_DAYS } from '../src/data/roadmap';
import { scoreCodingRubric, validateQuestionBank } from '../src/engine';
import type { ChapterId, LabId } from '../src/types';

const chapters: ChapterId[] = ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06',
  'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12'];
const labs: LabId[] = ['pointer-memory', 'deep-shallow-copy', 'linked-list-josephus', 'recursion-stack',
  'inheritance-vtable', 'concurrency-pool', 'tcp-socket'];

describe('真实题库与冲刺计划', () => {
  it('题库达到数量要求，每章均有选择题和编码实战', () => {
    expect(CHOICE_QUESTIONS.length).toBeGreaterThanOrEqual(60);
    expect(CODING_QUESTIONS.length).toBeGreaterThanOrEqual(16);
    expect(ALL_QUESTIONS).toHaveLength(CHOICE_QUESTIONS.length + CODING_QUESTIONS.length);
    expect(CHOICE_QUESTIONS.slice(0, ORIGINAL_CHOICE_QUESTIONS.length)).toEqual(ORIGINAL_CHOICE_QUESTIONS);
    expect(CODING_QUESTIONS.slice(0, ORIGINAL_CODING_QUESTIONS.length)).toEqual(ORIGINAL_CODING_QUESTIONS);
    expect(validateQuestionBank(ALL_QUESTIONS, MOCK_PAPERS)).toEqual([]);
    for (const chapter of chapters) {
      const questions = getQuestionsByChapter(chapter);
      const choices = questions.filter(({ type }) => type === 'choice');
      expect(choices.length).toBeGreaterThanOrEqual(4);
      expect(choices.some(({ sourceTag }) => sourceTag === 'ppt-original')).toBe(true);
      expect(choices.some(({ sourceTag }) => sourceTag === 'exam-variant')).toBe(true);
      expect(questions.some(({ type }) => type === 'coding')).toBe(true);
    }
    for (const question of ALL_QUESTIONS) {
      expect(getQuestionById(question.id)).toBe(question);
      if (question.sourceTag === 'ppt-original') expect(question.pptRef).toMatch(/^PPT .+ · S\d+/);
    }
    for (const choice of CHOICE_QUESTIONS) {
      expect(choice.optionExplanations).toHaveLength(4);
      for (const note of choice.optionExplanations ?? []) {
        expect(note.trim().length).toBeGreaterThanOrEqual(4);
      }
    }
    expect(getQuestionById('ch01-q01')?.stem).toContain('p2 = &i');
    const q1 = getQuestionById('ch01-q01');
    if (q1?.type === 'choice') {
      expect(q1.optionExplanations?.[1]).toContain('p2 = &i 同样非法');
    }
    expect(getQuestionById('ch05-q04')?.sourceTag).toBe('exam-variant');
    expect(getQuestionById('ch08-q07')?.stem).toContain('compareCourtship');
    expect(getQuestionById('not-a-question')).toBeUndefined();
  });

  it('每道编程题有递进提示、可核对标答和整数采分点', () => {
    for (const question of CODING_QUESTIONS) {
      expect(question.hints.length).toBeGreaterThanOrEqual(2);
      expect(question.hints.length).toBeLessThanOrEqual(3);
      expect(question.modelAnswer.trim()).not.toBe('');
      expect(question.pitfalls.length).toBeGreaterThan(0);
      expect(question.rubric.length).toBeGreaterThanOrEqual(3);
      expect(question.rubric.length).toBeLessThanOrEqual(6);
      expect(question.modelAnswer).toMatch(question.id === 'ch12-c01' ? /\S[ \t]+-- \S/ : /\S[ \t]+\/\/ \S/);
      if (question.sourceTag === 'homework' || question.sourceTag === 'past-exam') {
        expect(question.thinkingSteps?.length).toBeGreaterThanOrEqual(3);
        expect(question.thinkingSteps?.length).toBeLessThanOrEqual(5);
        expect(question.thinkingSteps?.every((step) => step.trim().length > 0)).toBe(true);
        expect(question.codingCategory).toBeDefined();
        expect(question.answerMode).toBeDefined();
        if (question.codingCategory === 'read-output') {
          expect(question.answerMode).toBe('output-trace');
          expect(question.starterCode).toBeTruthy();
        }
        if (question.codingCategory === 'design' || question.codingCategory === 'comprehensive') {
          expect(question.relatedChapters?.length).toBeGreaterThanOrEqual(3);
          expect(question.relatedChapters?.every((id) => chapters.includes(id))).toBe(true);
        }
        if (question.codingCategory === 'comprehensive') {
          expect(question.answerMode).toBe('pseudocode-guided');
          expect(question.guiLayout).toMatch(/^\+[-+]+\+\n\|/);
        }
      }
    }
  });

  it('完整收录原编号的 19 道真题并按新卷面统一配分', () => {
    const expectedByCategory = {
      programming: ['编程题', [1, 2, 3, 4, 5, 8, 15, 16, 17], 10],
      'read-output': ['编程题', [6, 7], 10],
      design: ['设计题', [1, 2, 3, 4, 5], 20],
      comprehensive: ['综合题', [1, 2, 5], 30],
    } as const;
    const pastExams = CODING_QUESTIONS.filter(({ sourceTag }) => sourceTag === 'past-exam');
    expect(pastExams).toHaveLength(19);
    for (const [category, [label, numbers, points]] of Object.entries(expectedByCategory)) {
      const questions = pastExams.filter(({ codingCategory }) => codingCategory === category);
      expect(questions.map(({ pptRef }) => pptRef)).toEqual(numbers.map((number) => `真题示例 · ${label} ${number}`));
      for (const question of questions) {
        expect(question.id).toMatch(new RegExp(`^exam-${question.chapterId}-c\\d{2}$`));
        expect(scoreCodingRubric(question, []).totalPoints).toBe(points);
      }
    }
  });

  it('收录 42 道作业选择和 48 道大题，合并或跳过指定的重复题', () => {
    const choices = CHOICE_QUESTIONS.filter(({ sourceTag }) => sourceTag === 'homework');
    const coding = CODING_QUESTIONS.filter(({ sourceTag }) => sourceTag === 'homework');
    expect(choices).toHaveLength(42);
    expect(coding).toHaveLength(48);
    for (const question of [...choices, ...coding]) {
      const letter = question.type === 'choice' ? 'q' : 'c';
      expect(question.id).toMatch(new RegExp(`^hw-${question.chapterId}-${letter}\\d{2}$`));
      expect(question.pptRef).toBeTruthy();
      expect(question.pptRef).not.toMatch(/串口通信作业|导论作业 · 第 [13] 题|复习基础练习2 · 第 3 题/);
    }
    expect(coding.filter(({ pptRef }) => pptRef?.includes('程序基础.docx · 第 3 题')).map(({ id }) => id))
      .toEqual(['hw-ch02-c03']);
    expect(coding.filter(({ pptRef }) => pptRef?.includes('继承.docx · 第 5 题')).map(({ id }) => id))
      .toEqual(['hw-ch08-c02']);
  });

  it('两组课堂练习按原题号各收录十题，答案对应订正后的选项', () => {
    const groups = [
      {
        source: '课堂练习2-面向对象客观题',
        ids: ['hw-ch05-q07', 'hw-ch05-q08', 'hw-ch07-q02', 'hw-ch05-q09', 'hw-ch08-q05',
          'hw-ch08-q06', 'hw-ch08-q07', 'hw-ch08-q08', 'hw-ch05-q10', 'hw-ch08-q09'],
        answers: [3, 1, 2, 1, 2, 1, 2, 1, 2, 1],
      },
      {
        source: '课堂练习3-基础部分客观题',
        ids: ['hw-ch01-q01', 'hw-ch03-q02', 'hw-ch02-q02', 'hw-ch02-q03', 'hw-ch03-q03',
          'hw-ch01-q02', 'hw-ch02-q04', 'hw-ch03-q04', 'hw-ch02-q05', 'hw-ch01-q03'],
        answers: [2, 2, 2, 3, 1, 0, 0, 0, 3, 3],
      },
    ];
    for (const { source, ids, answers } of groups) {
      const questions = CHOICE_QUESTIONS.filter(({ pptRef }) => pptRef?.startsWith(source));
      expect(questions.map(({ id }) => id)).toEqual(ids);
      expect(questions.map(({ answerIndex }) => answerIndex)).toEqual(answers);
      for (const [i, question] of questions.entries()) {
        expect(question.sourceTag).toBe('homework');
        expect(question.pptRef).toContain(`· 第 ${i + 1} 题`);
        expect(question.optionExplanations).toHaveLength(4);
        expect(JSON.stringify(question)).not.toMatch(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/i);
      }
    }
  });

  it('三套 100 分模拟卷的题目互异且严格按 20/30/20/30 分配置', () => {
    expect(MOCK_PAPERS.map(({ id }) => id)).toEqual(['mock-1', 'mock-2', 'mock-3']);
    expect(getMockPaperById('mock-4')).toBeUndefined();
    expect(MOCK_PAPERS.map(({ sections }) => sections?.designIds)).toEqual([
      ['exam-ch08-c01'], ['exam-ch08-c04'], ['exam-ch08-c03'],
    ]);
    expect(MOCK_PAPERS.map(({ sections }) => sections?.comprehensiveIds)).toEqual([
      ['exam-ch12-c01'], ['exam-ch12-c02'], ['exam-ch12-c05'],
    ]);
    const seen = new Set<string>();
    for (const paper of MOCK_PAPERS) {
      expect(getMockPaperById(paper.id)).toBe(paper);
      expect(paper.durationMinutes).toBe(120);
      expect(paper.choiceIds).toHaveLength(10);
      expect(paper.choicePointsEach).toBe(2);
      expect(paper.codingIds).toHaveLength(5);
      for (const id of [...paper.choiceIds, ...paper.codingIds]) {
        expect(seen.has(id)).toBe(false);
        seen.add(id);
      }
      expect(paper.choiceIds.map((id) => getQuestionById(id)?.type)).toEqual(Array(10).fill('choice'));
      const sections = paper.sections;
      if (!sections) throw new Error('缺少模拟卷分节 ' + paper.id);
      expect(sections.programmingIds).toHaveLength(3);
      expect(sections.designIds).toHaveLength(1);
      expect(sections.comprehensiveIds).toHaveLength(1);
      expect(paper.codingIds).toEqual([...sections.programmingIds, ...sections.designIds, ...sections.comprehensiveIds]);
      const codingScores = paper.codingIds.map((id) => {
        const question = getQuestionById(id);
        if (question?.type !== 'coding') throw new Error('非法编程题 ID ' + id);
        return scoreCodingRubric(question, []).totalPoints;
      });
      expect(codingScores).toEqual([10, 10, 10, 20, 30]);
      expect(paper.totalPoints).toBe(100);
    }
    expect(seen.size).toBe(45);
  });

  it('路线共 20 天，首 12 天按章学习，实验室与模拟卷引用合法', () => {
    expect(ROADMAP_DAYS.map(({ day }) => day)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(ROADMAP_DAYS.slice(0, 12).map(({ chapterIds }) => chapterIds)).toEqual(chapters.map((id) => [id]));
    expect(ROADMAP_DAYS.flatMap(({ mockPaperId, day }) => mockPaperId ? [[day, mockPaperId]] : []))
      .toEqual([[17, 'mock-1'], [18, 'mock-2'], [19, 'mock-3']]);
    for (const day of ROADMAP_DAYS) {
      expect(day.chapterIds.length).toBeGreaterThan(0);
      expect(day.chapterIds.every((id) => chapters.includes(id))).toBe(true);
      if (day.recommendedLabId) expect(labs).toContain(day.recommendedLabId);
      if (day.mockPaperId) expect(getMockPaperById(day.mockPaperId)).toBeDefined();
      expect(day.tasks.length).toBeGreaterThan(0);
    }
  });

  it('没有课件 HTML 转义残留及禁用套话', () => {
    const corpus = JSON.stringify([ALL_QUESTIONS, MOCK_PAPERS, ROADMAP_DAYS]);
    expect(corpus).not.toMatch(/&(?:lt|gt|amp|quot|apos|#x?[0-9a-f]+);/i);
    const banned = ['值得注意的是', '一般来说', '通常情况下', '某种程度上',
      '从严格意义上讲', '并非绝对', '视具体情况而定'];
    for (const phrase of banned) expect(corpus).not.toContain(phrase);
  });
});
