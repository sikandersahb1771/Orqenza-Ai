export type MistakeType = "grammar" | "spelling" | "punctuation" | "vocabulary" | "style";

export interface GrammarMistake {
  id: string;
  type: MistakeType;
  original: string;
  corrected: string;
  explanation: string;
  rule: string;
}

export interface VocabularySuggestion {
  original: string;
  improved: string;
  reason: string;
}

export interface GrammarScores {
  grammar: number; // 0 - 100
  clarity: number; // 0 - 100
  vocabulary: number; // 0 - 100
  readability: number; // 0 - 100
}

export interface ToneReport {
  primary: string; // e.g. "Professional", "Casual", "Academic", "Friendly", "Direct"
  clarityPercent: number; // e.g. 82
  grammarPercent: number; // e.g. 91
  readabilityLevel: "Very Easy" | "Easy" | "Medium" | "Advanced";
  notes: string;
}

export interface RewritesCollection {
  improved: string;
  shortened: string;
  expanded: string;
  simplified: string;
  paraphrased: string;
}

export interface TransformationsCollection {
  activeVoice: string;
  passiveVoice: string;
  directSpeech: string;
  indirectSpeech: string;
  britishEnglish: string;
  americanEnglish: string;
}

export interface GrammarAnalysisResult {
  originalText: string;
  correctedText: string;
  tone: ToneReport;
  scores: GrammarScores;
  mistakes: GrammarMistake[];
  vocabularySuggestions: VocabularySuggestion[];
  rewrites: RewritesCollection;
  transformations: TransformationsCollection;
  source?: string;
}
