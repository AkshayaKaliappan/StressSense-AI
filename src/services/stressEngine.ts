import { BASE_RECOMMENDATIONS, searchKnowledge } from "@/data/knowledgeBase";
import type {
  ChatMessage,
  FederatedRound,
  GenAiExplanation,
  ModelComparisonRow,
  StressFactor,
  StressFeatureKey,
  StressInput,
  StressLevel,
  StressPrediction,
  TrendPoint,
} from "@/types/stress";

export const DISCLAIMER =
  "StressSense AI is a wellness prototype. It estimates stress-risk from the values you provide and does not diagnose any medical or mental-health condition.";

export const FEATURE_META: Record<
  StressFeatureKey,
  {
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    weight: number;
    /** Value at which the feature contributes nothing. */
    best: number;
    /** Value at which the feature contributes its full weight. */
    worst: number;
    tooltip: string;
  }
> = {
  sleep_hours: {
    label: "Sleep",
    unit: "h",
    min: 3,
    max: 10,
    step: 0.1,
    weight: 0.24,
    best: 8,
    worst: 3,
    tooltip: "Average sleep duration per night over the recent period.",
  },
  workload: {
    label: "Workload",
    unit: "/10",
    min: 1,
    max: 10,
    step: 1,
    weight: 0.18,
    best: 1,
    worst: 10,
    tooltip: "Self-rated task and responsibility load, 1 (light) to 10 (very heavy).",
  },
  screen_time: {
    label: "Screen time",
    unit: "h",
    min: 1,
    max: 14,
    step: 0.5,
    weight: 0.13,
    best: 1,
    worst: 14,
    tooltip: "Daily hours spent on screens outside of restful use.",
  },
  hrv: {
    label: "HRV",
    unit: "ms",
    min: 15,
    max: 100,
    step: 1,
    weight: 0.18,
    best: 72,
    worst: 15,
    tooltip: "Heart-rate variability (RMSSD-style). Higher usually reflects better recovery.",
  },
  eda: {
    label: "EDA",
    unit: "µS",
    min: 0.2,
    max: 8,
    step: 0.1,
    weight: 0.12,
    best: 0.2,
    worst: 8,
    tooltip: "Electrodermal activity - skin conductance, a common arousal signal.",
  },
  heart_rate: {
    label: "Heart rate",
    unit: "bpm",
    min: 50,
    max: 120,
    step: 1,
    weight: 0.1,
    best: 50,
    worst: 120,
    tooltip: "Average resting heart rate in beats per minute.",
  },
  exercise_hours: {
    label: "Exercise",
    unit: "h",
    min: 0,
    max: 4,
    step: 0.1,
    weight: 0.1,
    best: 4,
    worst: 0,
    tooltip: "Daily physical activity. Acts as a protective factor in the model.",
  },
  respiration_rate: {
    label: "Respiration",
    unit: "br/min",
    min: 8,
    max: 25,
    step: 0.5,
    weight: 0.05,
    best: 8,
    worst: 25,
    tooltip: "Breaths per minute at rest.",
  },
};

export const FEATURE_ORDER: StressFeatureKey[] = [
  "sleep_hours",
  "workload",
  "screen_time",
  "hrv",
  "eda",
  "heart_rate",
  "exercise_hours",
  "respiration_rate",
];

export const DEFAULT_INPUT: StressInput = {
  sleep_hours: 5.5,
  workload: 8,
  screen_time: 9,
  hrv: 38,
  eda: 4.5,
  heart_rate: 88,
  exercise_hours: 0.4,
  respiration_rate: 18,
};

export const HIGH_STRESS_DEMO: StressInput = { ...DEFAULT_INPUT };

export const LOW_STRESS_DEMO: StressInput = {
  sleep_hours: 8,
  workload: 3,
  screen_time: 5,
  hrv: 72,
  eda: 1.5,
  heart_rate: 65,
  exercise_hours: 2,
  respiration_rate: 13,
};

const TOTAL_WEIGHT = FEATURE_ORDER.reduce((sum, key) => sum + FEATURE_META[key].weight, 0);
const CALIBRATION = 1.15;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function normalizedRisk(key: StressFeatureKey, rawValue: number): number {
  const meta = FEATURE_META[key];
  const value = clamp(rawValue, meta.min, meta.max);
  const span = meta.worst - meta.best;
  if (span === 0) return 0;
  return clamp((value - meta.best) / span, 0, 1);
}

export function sanitizeInput(input: Partial<StressInput>): StressInput {
  const result = {} as StressInput;
  for (const key of FEATURE_ORDER) {
    const meta = FEATURE_META[key];
    const raw = Number(input[key]);
    result[key] = Number.isFinite(raw) ? clamp(raw, meta.min, meta.max) : DEFAULT_INPUT[key];
  }
  return result;
}

export function calculateStressScore(input: StressInput): number {
  const safe = sanitizeInput(input);
  let weighted = 0;
  for (const key of FEATURE_ORDER) {
    weighted += normalizedRisk(key, safe[key]) * FEATURE_META[key].weight;
  }
  return clamp(Math.round((weighted / TOTAL_WEIGHT) * 100 * CALIBRATION), 0, 100);
}

export function classifyStress(score: number): StressLevel {
  if (score <= 33) return "Low";
  if (score <= 66) return "Moderate";
  return "High";
}

export function getFeatureImportance(input: StressInput): StressFactor[] {
  const safe = sanitizeInput(input);
  const score = calculateStressScore(safe);

  const raw = FEATURE_ORDER.map((key) => {
    const meta = FEATURE_META[key];
    const risk = normalizedRisk(key, safe[key]);
    return { key, meta, risk, weighted: risk * meta.weight };
  });

  const totalWeighted = raw.reduce((sum, item) => sum + item.weighted, 0) || 1;

  return raw
    .map(({ key, meta, risk, weighted }) => {
      const share = round((weighted / totalWeighted) * 100, 1);
      const contribution = round((weighted / totalWeighted) * score, 1);
      const protectiveKey = key === "exercise_hours" || key === "hrv" || key === "sleep_hours";
      const direction: StressFactor["direction"] =
        protectiveKey && risk < 0.35 ? "protective" : risk < 0.2 ? "protective" : "contributor";
      return {
        key,
        label: meta.label,
        value: safe[key],
        unit: meta.unit,
        contribution,
        share,
        direction,
        note:
          direction === "protective"
            ? `${meta.label} is currently reducing the estimate.`
            : `${meta.label} is one of the model contributors to the estimate.`,
      } satisfies StressFactor;
    })
    .sort((a, b) => b.share - a.share);
}

export function predictStress(input: StressInput): StressPrediction {
  const safe = sanitizeInput(input);
  const stressScore = calculateStressScore(safe);
  const confidence = clamp(Math.round(83 + (18 * Math.abs(stressScore - 50)) / 50), 70, 97);

  return {
    stressScore,
    stressLevel: classifyStress(stressScore),
    confidence,
    factors: getFeatureImportance(safe),
    input: safe,
    source: "demo-engine",
    createdAt: new Date().toISOString(),
  };
}

function joinLabels(labels: string[]): string {
  if (labels.length === 0) return "no single dominant factor";
  const lower = labels.map((l) => l.toLowerCase());
  if (lower.length === 1) return lower[0] ?? "";
  return `${lower.slice(0, -1).join(", ")} and ${lower[lower.length - 1] ?? ""}`;
}

export function generateExplanation(prediction: StressPrediction): GenAiExplanation {
  const contributors = prediction.factors
    .filter((f) => f.direction === "contributor")
    .slice(0, 3)
    .map((f) => f.label);
  const protective = prediction.factors
    .filter((f) => f.direction === "protective")
    .map((f) => f.label);

  const levelPhrase =
    prediction.stressLevel === "High"
      ? "elevated"
      : prediction.stressLevel === "Moderate"
        ? "moderate"
        : "low";

  const narrative = [
    `Your current stress-risk estimate is ${levelPhrase} at ${prediction.stressScore}%, with ${prediction.confidence}% model confidence.`,
    `The model found ${joinLabels(contributors)} to be the strongest contributors to this estimate.`,
    protective.length > 0
      ? `${joinLabels(protective).replace(/^./, (c) => c.toUpperCase())} currently work in your favour and pull the estimate down.`
      : "No strong protective factors were detected in these values, so small improvements in any single area may help.",
    "These are statistical associations produced by a demo model, not a clinical assessment.",
  ].join(" ");

  const orderedRecommendations = [...BASE_RECOMMENDATIONS].sort((a, b) => {
    const rank = (topic: string) =>
      contributors.some((c) => topic.toLowerCase().includes((c.toLowerCase().split(" ")[0] ?? c).toLowerCase()))
        ? 0
        : 1;
    return rank(a.topic) - rank(b.topic);
  });

  return {
    headline: `${prediction.stressLevel} stress-risk estimate (${prediction.stressScore}%)`,
    narrative,
    contributors,
    protective,
    recommendations: orderedRecommendations,
    disclaimer: DISCLAIMER,
  };
}

export const SUGGESTED_QUESTIONS = [
  "Why is my stress high?",
  "What factors affected my score?",
  "What can I do now?",
  "Explain my stress trend.",
];

export function chatWithAssistant(
  question: string,
  prediction: StressPrediction,
  trend: TrendPoint[],
): { content: string; sources: string[] } {
  const q = question.toLowerCase().trim();
  const contributors = prediction.factors
    .filter((f) => f.direction === "contributor")
    .slice(0, 3)
    .map((f) => f.label);
  const entries = searchKnowledge(q);
  const sources = entries.map((entry) => entry.topic);

  const contextLine = `Your current stress-risk estimate is ${prediction.stressScore}% (${prediction.stressLevel}, ${prediction.confidence}% confidence). The strongest model contributors are ${joinLabels(contributors)}.`;

  let body: string;

  if (q.includes("trend") || q.includes("history") || q.includes("week")) {
    const first = trend[0]?.score ?? prediction.stressScore;
    const last = trend[trend.length - 1]?.score ?? prediction.stressScore;
    const delta = last - first;
    const movement =
      delta > 3 ? "drifted upward" : delta < -3 ? "eased downward" : "stayed fairly flat";
    body = `Across the shown period your estimate has ${movement}, from ${first}% to ${last}%. Day-to-day changes are expected; the pattern over several days is more informative than a single reading.`;
  } else if (q.includes("do now") || q.includes("help") || q.includes("reduce") || q.includes("improve")) {
    body = entries
      .flatMap((entry) => entry.tips.slice(0, 2).map((tip) => `• ${tip}`))
      .join("\n");
  } else if (q.includes("factor") || q.includes("why") || q.includes("explain") || q.includes("score")) {
    body = prediction.factors
      .slice(0, 4)
      .map(
        (f) =>
          `• ${f.label} (${f.value}${f.unit}) — ${f.share}% of total model contribution, ${f.direction === "protective" ? "currently protective" : "raising the estimate"}.`,
      )
      .join("\n");
  } else {
    const primary = entries[0];
    body = primary
      ? `${primary.summary}\n${primary.tips.map((tip) => `• ${tip}`).join("\n")}`
      : "Small, repeatable routines around sleep, breaks and light movement are the most reliable places to start.";
  }

  return {
    content: `${contextLine}\n\n${body}\n\nThese are model associations, not medical diagnoses.`,
    sources,
  };
}

export function createChatMessage(
  role: ChatMessage["role"],
  content: string,
  sources: string[] = [],
): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.round(performance.now() * 1000)}`,
    role,
    content,
    sources,
    createdAt: new Date().toISOString(),
  };
}

const GLOBAL_ACCURACY: number[] = [0.72, 0.77, 0.81, 0.84, 0.86, 0.88, 0.89, 0.9, 0.91, 0.92];

export function runFederatedSimulation(clients = 5, rounds = 10): FederatedRound[] {
  return Array.from({ length: rounds }, (_, index) => {
    const globalAccuracy: number = GLOBAL_ACCURACY[index] ?? 0.92;
    const clientAccuracies = Array.from({ length: clients }, (_, clientIndex) =>
      round(
        clamp(globalAccuracy + (((clientIndex * 7 + index * 3) % 9) - 4) / 100, 0.5, 0.99),
        3,
      ),
    );
    const participatingClients = clients - (index % 2 === 1 ? 1 : 0);
    return {
      round: index + 1,
      participatingClients,
      clientAccuracies,
      globalAccuracy,
    } satisfies FederatedRound;
  });
}

export const MODEL_COMPARISON: ModelComparisonRow[] = [
  {
    model: "Centralized ML",
    accuracy: 0.93,
    precision: 0.92,
    recall: 0.91,
    f1: 0.915,
    communicationCost: "None (raw data centralized)",
  },
  {
    model: "FedAvg",
    accuracy: 0.92,
    precision: 0.9,
    recall: 0.89,
    f1: 0.895,
    communicationCost: "Moderate (10 rounds x 5 clients)",
  },
  {
    model: "FedProx",
    accuracy: 0.915,
    precision: 0.905,
    recall: 0.9,
    f1: 0.902,
    communicationCost: "Moderate-high (proximal term)",
  },
  {
    model: "Personalized FL",
    accuracy: 0.94,
    precision: 0.93,
    recall: 0.92,
    f1: 0.925,
    communicationCost: "Moderate (+ local fine-tuning)",
  },
];

export const WEEK_TREND: TrendPoint[] = [
  { label: "Mon", score: 42 },
  { label: "Tue", score: 48 },
  { label: "Wed", score: 55 },
  { label: "Thu", score: 51 },
  { label: "Fri", score: 63 },
  { label: "Sat", score: 58 },
  { label: "Sun", score: 72 },
];

export const MONTH_TREND: TrendPoint[] = Array.from({ length: 30 }, (_, index) => {
  const base = 38 + Math.round(24 * Math.sin((index / 29) * Math.PI * 1.4));
  const drift = Math.round(index * 0.5);
  return { label: `Day ${index + 1}`, score: clamp(base + drift, 0, 100) };
});
