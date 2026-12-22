export type AtlasTrackId = 'memory' | 'object' | 'poly' | 'io-app';
export type AtlasAccentToken = 'indigo' | 'vermilion' | 'pine' | 'amber';
export type AtlasVizId =
  'callback-flow' | 'ctor-chain' | 'const-friend' | 'operator-expand' | 'poly-matrix' | 'file-stream';
export type AtlasErrorGroupId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9';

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
  chapterIds: string[];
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
