export type StressLevel = "Low" | "Moderate" | "High";

export interface StressInput {
  sleep_hours: number;
  workload: number;
  screen_time: number;
  hrv: number;
  eda: number;
  heart_rate: number;
  exercise_hours: number;
  respiration_rate: number;
}

export type StressFeatureKey = keyof StressInput;

export interface StressFactor {
  key: StressFeatureKey;
  label: string;
  value: number;
  unit: string;
  /** Model contribution in score points (positive = raises estimate). */
  contribution: number;
  /** Share of total model contribution, 0-100. */
  share: number;
  direction: "contributor" | "protective";
  note: string;
}

export interface StressPrediction {
  stressScore: number;
  stressLevel: StressLevel;
  confidence: number;
  factors: StressFactor[];
  input: StressInput;
  source: "demo-engine" | "backend";
  createdAt: string;
}

export interface StressHistoryEntry {
  id: string;
  date: string;
  stressScore: number;
  stressLevel: StressLevel;
  topFactor: string;
  source: StressPrediction["source"];
}

export interface FederatedRound {
  round: number;
  participatingClients: number;
  clientAccuracies: number[];
  globalAccuracy: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources: string[];
  createdAt: string;
}

export interface WellnessRecommendation {
  id: string;
  title: string;
  description: string;
  topic: string;
}

export interface GenAiExplanation {
  headline: string;
  narrative: string;
  contributors: string[];
  protective: string[];
  recommendations: WellnessRecommendation[];
  disclaimer: string;
}

export interface ModelComparisonRow {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  communicationCost: string;
}

export interface TrendPoint {
  label: string;
  score: number;
}
