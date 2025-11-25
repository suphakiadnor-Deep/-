export interface KeywordMatch {
  phrase: string;
  category: 'Aggressive' | 'Hesitant' | 'Neutral' | 'Positive';
  score: number; // 1-10 severity
  suggestion: string;
}

export interface ToneMetrics {
  aggressionScore: number; // 0-100
  hesitationScore: number; // 0-100
  confidenceScore: number; // 0-100
  empathyScore: number; // 0-100
}

export interface AnalysisResult {
  metrics: ToneMetrics;
  keywords: KeywordMatch[];
  overallFeedback: string;
  improvedVersion: string;
}

export const INITIAL_ANALYSIS: AnalysisResult = {
  metrics: { aggressionScore: 0, hesitationScore: 0, confidenceScore: 0, empathyScore: 0 },
  keywords: [],
  overallFeedback: '',
  improvedVersion: ''
};