import type {
  Chapter, ChoiceQuestion, CodingCategory, CodingQuestion, MockExamPaper, QuestionFilter, QuestionProgressRecord,
  QuizQuestion, RubricScoreResult, StudyProgressState,
} from '../types';

type QuestionRecords = Record<string, QuestionProgressRecord>;
const chapterIdPattern = /^ch(?:0[1-9]|1[0-2])$/;

export function questionSearchFields(question: QuizQuestion): string[] {
  const common = [question.id, question.chapterId, question.title, question.stem, question.pptRef ?? '',
    question.explanation];
  return question.type === 'choice'
    ? [...common, question.code ?? '', ...question.options, question.pitfall ?? '']
    : [...common, question.starterCode ?? '', question.modelAnswer, ...question.hints,
      ...question.pitfalls, ...question.rubric.map((point) => point.text),
      ...(question.thinkingSteps ?? []), question.guiLayout ?? ''];
}

export function searchTerms(query: string): string[] {
  const normalized = normalizeSearchText(query);
  return normalized ? normalized.split(/\s+/) : [];
}

export function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase().replace(/\bppt\s*(?=\d)/g, 'ppt ');
}

const normalizedQuestionFieldsCache = new WeakMap<QuizQuestion, readonly string[]>();

export function getNormalizedQuestionFields(question: QuizQuestion): readonly string[] {
  let cached = normalizedQuestionFieldsCache.get(question);
  if (!cached) {
    cached = questionSearchFields(question).map(normalizeSearchText);
    normalizedQuestionFieldsCache.set(question, cached);
  }
  return cached;
}

function getRecord(records: QuestionRecords, id: string): QuestionProgressRecord | undefined {
  return Object.hasOwn(records, id) ? records[id] : undefined;
}

export function getMistakeBookStatus(record?: QuestionProgressRecord): 'mistake' | 'review' | undefined {
  if (!record) return;
  if (record.mistakeBook) {
    return record.mistakeBook.checked ? (record.status === 'review' ? 'review' : 'mistake') : undefined;
  }
  return record.status === 'mistake' || record.status === 'review' ? record.status : undefined;
}

export function filterQuestions(
  questions: readonly QuizQuestion[], filter: QuestionFilter, records: QuestionRecords,
): QuizQuestion[] {
  const terms = searchTerms(filter.search ?? '');
  const chapterFilter = filter.chapterId && filter.chapterId !== 'all' ? filter.chapterId : null;
  const typeFilter = filter.type && filter.type !== 'all' ? filter.type : null;
  const categoryFilter = filter.codingCategory === 'all' ? undefined : filter.codingCategory;
  const sourceFilter = filter.sourceTag && filter.sourceTag !== 'all' ? filter.sourceTag : null;
  const statusFilter = filter.status && filter.status !== 'all' ? filter.status : null;
  const minStars = filter.minStars && filter.minStars > 1 ? filter.minStars : 0;

  return questions.filter((question) => {
    if (
      chapterFilter &&
      chapterFilter !== question.chapterId &&
      !(question.type === 'coding' && question.relatedChapters?.includes(chapterFilter))
    ) return false;
    if (typeFilter && typeFilter !== question.type) return false;
    if (categoryFilter && (question.type !== 'coding' ||
        (question.codingCategory ?? 'programming') !== categoryFilter)) return false;
    if (sourceFilter && sourceFilter !== question.sourceTag) return false;
    if (minStars && question.stars < minStars) return false;
    if (statusFilter) {
      const rec = getRecord(records, question.id);
      if (statusFilter === 'mistake') {
        if (getMistakeBookStatus(rec) === undefined) return false;
      } else if (statusFilter !== (rec?.status ?? 'unseen')) {
        return false;
      }
    }
    if (terms.length > 0) {
      const fields = getNormalizedQuestionFields(question);
      for (let i = 0; i < terms.length; i++) {
        const term = terms[i];
        let matched = false;
        for (let j = 0; j < fields.length; j++) {
          if (fields[j].includes(term)) {
            matched = true;
            break;
          }
        }
        if (!matched) return false;
      }
    }
    return true;
  });
}

export function gradeChoiceQuestion(question: ChoiceQuestion, selectedIndex: number) {
  const correct = question.answerIndex === selectedIndex;
  return { correct, recommendedStatus: correct ? 'mastered' as const : 'mistake' as const };
}

export function scoreCodingRubric(question: CodingQuestion, checkedRubricIds: readonly string[]): RubricScoreResult {
  const checked = new Set(checkedRubricIds);
  let totalPoints = 0;
  let earnedPoints = 0;
  for (const point of question.rubric) {
    totalPoints += point.points;
    if (checked.has(point.id)) earnedPoints += point.points;
  }
  const ratio = totalPoints > 0 ? earnedPoints / totalPoints : 0;
  const recommendedStatus = ratio >= 0.85 ? 'mastered' : ratio >= 0.5 ? 'review' : 'mistake';
  return { earnedPoints, totalPoints, ratio, recommendedStatus };
}

export function getMistakeQueue(
  questions: readonly QuizQuestion[], records: QuestionRecords,
): QuizQuestion[] {
  const queue = questions.flatMap((question) => {
    const record = getRecord(records, question.id);
    const bookStatus = getMistakeBookStatus(record);
    return record && bookStatus ? [{ question, record, bookStatus }] : [];
  });
  return queue.sort((a, b) =>
    Number(b.bookStatus === 'mistake') - Number(a.bookStatus === 'mistake') ||
    b.record.wrongCount - a.record.wrongCount ||
    b.question.stars - a.question.stars ||
    a.question.id.localeCompare(b.question.id),
  ).map(({ question }) => question);
}

export function getChapterProgress(chapter: Chapter, state: StudyProgressState, questions: readonly QuizQuestion[]) {
  const sectionIds = new Set(state.completedSectionIds);
  const checklistIds = new Set(state.checklistDoneIds);
  const ownQuestions = questions.filter(({ chapterId }) => chapterId === chapter.id);
  const totalSections = chapter.sections.length;
  const totalChecklist = chapter.checklist.length;
  const totalQuestions = ownQuestions.length;
  const completedSections = chapter.sections.filter(({ id }) => sectionIds.has(id)).length;
  const completedChecklist = chapter.checklist.filter(({ id }) => checklistIds.has(id)).length;
  const masteredQuestions = ownQuestions.filter(({ id }) => getRecord(state.questionRecords, id)?.status === 'mastered').length;
  const total = totalSections + totalChecklist + totalQuestions;
  const percent = total === 0 ? 0 : Math.round(100 * (completedSections + completedChecklist + masteredQuestions) / total);
  return { completedSections, totalSections, completedChecklist, totalChecklist, masteredQuestions, totalQuestions, percent };
}

export function validateQuestionBank(questions: readonly QuizQuestion[], mockPapers: readonly MockExamPaper[]): string[] {
  const errors: string[] = [];
  const byId = new Map<string, QuizQuestion>();
  const escaped = /&(?:lt|gt|amp|quot|apos|nbsp|#(?:[0-9]+|x[0-9a-f]+));/i;
  for (const question of questions) {
    if (!question.id || byId.has(question.id)) errors.push('题目 ID 无效或重复：' + question.id);
    byId.set(question.id, question);
    if (!chapterIdPattern.test(question.chapterId)) errors.push(question.id + ' 的章节无效');
    if (escaped.test(JSON.stringify(question))) errors.push(question.id + ' 含 HTML 转义');
    if (question.type === 'choice') {
      if (question.options.length !== 4 || !Number.isInteger(question.answerIndex) ||
          question.answerIndex < 0 || question.answerIndex > 3) {
        errors.push(question.id + ' 的选项或答案索引无效');
      }
    } else {
      const rubricIds = new Set(question.rubric.map(({ id }) => id));
      if (question.rubric.length === 0 || rubricIds.size !== question.rubric.length || rubricIds.has('') ||
          question.rubric.some(({ points }) => !Number.isSafeInteger(points) || points <= 0)) {
        errors.push(question.id + ' 的采分点无效');
      }
    }
  }

  const paperIds = new Set<string>();
  for (const paper of mockPapers) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(paper.id) || paperIds.has(paper.id)) {
      errors.push('试卷 ID 无效或重复：' + paper.id);
    }
    paperIds.add(paper.id);
    const ids = [...paper.choiceIds, ...paper.codingIds];
    if (ids.length !== new Set(ids).size) errors.push(paper.id + ' 含重复题目');
    if (paper.choiceIds.length !== 10 || paper.choicePointsEach !== 2 || paper.codingIds.length !== 5) {
      errors.push(paper.id + ' 的题型配置无效');
    }
    for (const id of paper.choiceIds) {
      if (byId.get(id)?.type !== 'choice') errors.push(paper.id + ' 的选择题引用无效：' + id);
    }
    let codingTotal = 0;
    for (const id of paper.codingIds) {
      const question = byId.get(id);
      if (question?.type === 'coding') {
        codingTotal += scoreCodingRubric(question, []).totalPoints;
      } else {
        errors.push(paper.id + ' 的编程题引用无效：' + id);
      }
    }
    if (codingTotal !== 80 || paper.totalPoints !== 100 ||
        paper.totalPoints !== paper.choiceIds.length * paper.choicePointsEach + codingTotal) {
      errors.push(paper.id + ' 的试卷总分无效');
    }
    const sections = paper.sections;
    if (!sections || !Array.isArray(sections.programmingIds) || !Array.isArray(sections.designIds) ||
        !Array.isArray(sections.comprehensiveIds)) {
      errors.push(paper.id + ' 缺少有效的分节配置');
    } else {
      const orderedIds = [...sections.programmingIds, ...sections.designIds, ...sections.comprehensiveIds];
      if (orderedIds.length !== paper.codingIds.length || orderedIds.some((id, i) => id !== paper.codingIds[i])) {
        errors.push(paper.id + ' 的大题顺序与分节配置不一致');
      }
      const sectionRules: [string, string[], number, number, CodingCategory[]][] = [
        ['编程题', sections.programmingIds, 3, 10, ['programming', 'read-output']],
        ['设计题', sections.designIds, 1, 20, ['design']],
        ['综合题', sections.comprehensiveIds, 1, 30, ['comprehensive']],
      ];
      for (const [name, sectionIds, count, points, categories] of sectionRules) {
        if (sectionIds.length !== count) errors.push(paper.id + ' 的' + name + '数量无效');
        for (const id of sectionIds) {
          const question = byId.get(id);
          if (question?.type !== 'coding' || !categories.includes(question.codingCategory ?? 'programming') ||
              scoreCodingRubric(question, []).totalPoints !== points) {
            errors.push(paper.id + ' 的' + name + '题型或分值无效：' + id);
          }
        }
      }
    }
    if (escaped.test(JSON.stringify(paper))) errors.push(paper.id + ' 含 HTML 转义');
  }
  return errors;
}
