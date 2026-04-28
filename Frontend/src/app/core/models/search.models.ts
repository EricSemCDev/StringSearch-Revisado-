// ─── Request Models ──────────────────────────────────────────────────────────

export interface SearchCommand {
  text: string;
  pattern: string;
  algorithm: AlgorithmId;
}

export interface MultiFileSearchCommand {
  files: FileContent[];
  pattern: string;
  algorithm: AlgorithmId;
}

export interface FileContent {
  fileName: string;
  content: string;
}

// ─── Response Models ─────────────────────────────────────────────────────────

export interface SearchResult {
  algorithm: string;
  algorithmDisplayName: string;
  occurrences: number[];
  totalOccurrences: number;
  executionTimeMs: number;
  executionTimeNs: number;
  totalComparisons: number;
  textLength: number;
  patternLength: number;
  theoreticalComplexity: string;
  complexityDescription: string;
  complexityAnalysis: string;
}

export interface MultiFileSearchResult {
  fileResults: FileSearchResult[];
  algorithm: string;
  totalExecutionTimeMs: number;
}

export interface FileSearchResult {
  fileName: string;
  result: SearchResult;
}

export interface AlgorithmInfo {
  id: AlgorithmId;
  displayName: string;
  description: string;
  bestCase: string;
  averageCase: string;
  worstCase: string;
  spaceComplexity: string;
  useCaseDescription: string;
}

// ─── Type Aliases ─────────────────────────────────────────────────────────────

export type AlgorithmId = 'naive' | 'rabinkarp' | 'kmp' | 'boyermoore';
