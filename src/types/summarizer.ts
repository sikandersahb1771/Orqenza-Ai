export type SummaryTab = 
  | "short" 
  | "detailed" 
  | "oneline" 
  | "keypoints" 
  | "study_notes" 
  | "exam_notes" 
  | "questions";

export interface StudyNotes {
  topic: string;
  definition: string;
  keyConcepts: string[];
  importantPoints: string[];
  summaryConclusion?: string;
}

export interface ExamDefinition {
  term: string;
  definition: string;
}

export interface ExamQuestionPrompt {
  question: string;
  marks?: string; // e.g. "3 Marks", "5 Marks", "10 Marks"
  sampleAnswer?: string;
  tip?: string;
}

export interface ExamNotes {
  topic: string;
  definitions: ExamDefinition[];
  importantPoints: string[];
  examples: string[];
  advantages: string[];
  disadvantages: string[];
  possibleExamQuestions: ExamQuestionPrompt[];
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: string[]; // typically 4 options
  correctOptionIndex: number; // 0, 1, 2, or 3
  correctAnswer: string;
  explanation: string;
}

export interface OpenQuestion {
  id: string;
  question: string;
  marks: string; // e.g. "2-3 Marks" or "5-8 Marks"
  keyPointsExpected: string[];
  modelAnswer: string;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface QuestionCollection {
  mcqs: MCQQuestion[];
  shortAns: OpenQuestion[];
  longAns: OpenQuestion[];
  trueFalse: TrueFalseQuestion[];
}

export interface SummarizerResult {
  metadata: {
    topic: string;
    originalWordCount: number;
    originalCharCount: number;
    estimatedReadTimeMinutes: number;
  };
  shortSummary: string;
  detailedSummary: string;
  oneLineSummary: string;
  keyPoints: string[];
  studyNotes: StudyNotes;
  examNotes: ExamNotes;
  questions: QuestionCollection;
  source?: string;
}
