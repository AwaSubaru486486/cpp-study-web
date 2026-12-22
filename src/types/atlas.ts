import type { ChapterId } from './course';

export type AtlasTrackId = 'memory' | 'object' | 'poly' | 'io-app';
export type AtlasAccentToken = 'indigo' | 'vermilion' | 'pine' | 'amber';
export type AtlasVizId =
  | 'callback-flow'
  | 'ctor-chain'
  | 'const-friend'
  | 'operator-expand'
  | 'poly-matrix'
  | 'file-stream';
export type AtlasErrorGroupId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9';
export type AtlasPriority = 'P0' | 'P1' | 'P2';

export interface AtlasTrackMeta {
  id: AtlasTrackId;
  order: number;
  label: string;
  shortLabel: string;
  accent: AtlasAccentToken;
  summary: string;
}

export interface AtlasNode {
  id: string;
  label: string;
  trackId: AtlasTrackId;
  col: 0 | 1 | 2 | 3;
  chapterIds: ChapterId[];
  summary: string;
  truth: string;
  examFocus: string;
  studyPath: string;
  quizPath: string;
  vizId?: AtlasVizId;
  errorGroups: AtlasErrorGroupId[];
}

export interface AtlasEdge {
  from: string;
  to: string;
  kind: 'prerequisite' | 'cross-chapter';
  note: string;
}

export interface AtlasVizMeta {
  id: AtlasVizId;
  order: number;
  title: string;
  shortTitle: string;
  trackId: AtlasTrackId;
  chapterIds: ChapterId[];
  errorGroups: AtlasErrorGroupId[];
  goal: string;
  takeaway: string;
  relatedStudyPath: string;
  relatedQuizPath: string;
}

export interface AtlasErrorGroupMeta {
  id: AtlasErrorGroupId;
  label: string;
  shortLabel: string;
  coreQuestion: string;
  trackId: AtlasTrackId;
}

export interface AtlasContrastCard {
  id: string;
  title: string;
  trackId: AtlasTrackId;
  errorGroup: AtlasErrorGroupId;
  priority: AtlasPriority;
  chapterIds: ChapterId[];
  misconception: string;
  truth: string;
  anchor: string;
  code: string;
  codeCaption: string;
  examAngle: string;
  studyPath: string;
  quizPath: string;
  vizId?: AtlasVizId;
}

export type ExamSymbolKind = 'function' | 'type' | 'object' | 'member' | 'const';

export interface ExamSymbolParam {
  name: string;
  type: string;
  note: string;
}

export interface ExamCodeSymbolInfo {
  id: string;
  token: string;
  partIds?: string[];
  kind: ExamSymbolKind;
  accent: AtlasAccentToken;
  owner: string;
  signature: string;
  summary: string;
  details?: ExamSymbolParam[];
  examTip?: string;
  refItemId?: string;
}

export interface ExamCodeRoleGroup {
  pointIndex: 1 | 2 | 3;
  label: string;
  accent: AtlasAccentToken;
  lines: number[];
  keyTokens: string[];
}

export interface ExamRubricPart {
  id: string;
  order: number;
  label: string;
  points: number;
  summary: string;
  scoringPoints: string[];
  practicalTip: string;
  skeletonCode: string;
  codeGroups?: ExamCodeRoleGroup[];
  paramTokens?: string[];
}

export interface ExamStrategyCard {
  id: string;
  title: string;
  pointsLabel: string;
  badge: string;
  approach: string;
  keyTakeaways: string[];
  dontMiss: string;
}

export interface EngineeringQuickCard {
  id: string;
  title: string;
  chapterId: ChapterId;
  accent: AtlasAccentToken;
  tagline: string;
  flowSteps: string[];
  keyPoints: string[];
  examPitfall: string;
  studyPath: string;
  quizPath: string;
}

export type AtlasRefTabId = 'headers' | 'functions' | 'workflows';
export type AtlasExamLevel = 'must' | 'frequent' | 'know';
export type AtlasHeaderCategoryId =
  | 'io'
  | 'string-math'
  | 'stl-util'
  | 'concurrency'
  | 'win-net'
  | 'database';
export type AtlasFunctionCategoryId =
  | 'mem-str'
  | 'file-io'
  | 'socket'
  | 'thread-serial'
  | 'win-gui'
  | 'db-sql';
export type AtlasWorkflowCategoryId =
  | 'socket'
  | 'file'
  | 'thread-serial'
  | 'gui-db'
  | 'exam-main';

export interface AtlasRefCategoryMeta<T extends string = string> {
  id: T;
  label: string;
  shortLabel: string;
  accent: AtlasAccentToken;
  description: string;
}

export interface AtlasHeaderItem {
  id: string;
  header: string;
  legacyAlias?: string;
  category: AtlasHeaderCategoryId;
  examLevel: AtlasExamLevel;
  pptRef: string;
  chapterId: ChapterId;
  role: string;
  keyItems: string[];
  examNote: string;
  studyPath: string;
  quizPath: string;
}

export interface AtlasFunctionItem {
  id: string;
  name: string;
  signature: string;
  header: string;
  category: AtlasFunctionCategoryId;
  examLevel: AtlasExamLevel;
  pptRef: string;
  chapterId: ChapterId;
  summary: string;
  paramNote: string;
  returnNote: string;
  examTip: string;
  studyPath: string;
  quizPath: string;
}

export interface AtlasWorkflowItem {
  id: string;
  order: number;
  title: string;
  category: AtlasWorkflowCategoryId;
  examLevel: AtlasExamLevel;
  pptRef: string;
  chapterId: ChapterId;
  accent: AtlasAccentToken;
  scenario: string;
  headers: string[];
  steps: string[];
  mustWrite: string;
  canOmit: string;
  codeTitle: string;
  language: 'cpp' | 'sql';
  code: string;
  studyPath: string;
  quizPath: string;
}
