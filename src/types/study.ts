export type ChapterId = 1 | 2 | 3 | 4;

export interface CodeOrFormulaBlock {
  label: string;
  language: 'hdl' | 'asm' | 'formula' | 'python' | 'table';
  content: string;
  caption?: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  finalAnswer: string;
}

export interface InlineQuestion {
  id: string;
  prompt: string;
  options?: string[];
  answer: string;
  reasoning: string;
  marks?: number;
}

export interface StudyTopic {
  id: string;
  chapterId: ChapterId;
  code: string; // e.g. "1.1"
  title: string;
  estimatedMinutes: number;
  syllabusTags: string[];
  sourceRefs: string[];
  missingNoteFlag?: string;
  simpleExplanation: {
    hook: string;
    paragraphs: string[];
    analogyTitle: string;
    analogyBody: string;
    stepByStep: string[];
  };
  keyTakeaways: string[];
  formulasOrSnippets: CodeOrFormulaBlock[];
  workedExamples: WorkedExample[];
  examTips40: string[];
  commonTraps: string[];
  selfCheck: InlineQuestion[];
}

export interface StudyChapter {
  id: ChapterId;
  unitLabel: string;
  title: string;
  bookMapping: string;
  hours: number;
  courseOutcomes: string;
  summary: string;
  examFocusSummary: string;
  missingAlerts: string[];
  topics: StudyTopic[];
}

export type QuestionType = 'mcq' | 'short' | 'numerical' | 'long';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface QuestionBankItem {
  id: string;
  chapterId: ChapterId;
  topicId: string;
  topicTitle: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: 1 | 2 | 4 | 5 | 8;
  sourceTag: string;
  question: string;
  options?: string[];
  correctOptionIndex?: number;
  answer: string;
  markingScheme: string[];
  solutionSteps: string[];
  commonMistake: string;
}

export interface SyllabusGapItem {
  id: string;
  chapterId: ChapterId | 'exam';
  syllabusItem: string;
  status: 'covered' | 'partial-missing-notes' | 'mismatch-noted';
  details: string;
  whatToSupply?: string;
}

export interface ProgressState {
  completedTopicIds: string[];
  bookmarkedTopicIds: string[];
  /** topicId -> { questionId -> boolean (true = marked correct/mastered) } */
  selfCheckResults: Record<string, Record<string, boolean>>;
  /** questionId -> 'mastered' | 'review' */
  bankStatus: Record<string, 'mastered' | 'review'>;
  lastVisitedTopicId?: string;
}
