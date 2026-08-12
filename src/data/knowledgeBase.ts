import type { WellnessRecommendation } from "@/types/stress";

export interface KnowledgeEntry {
  id: string;
  topic: string;
  title: string;
  keywords: string[];
  summary: string;
  tips: string[];
}

/** Local, offline "RAG" knowledge base. No external service required. */
export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "sleep-hygiene",
    topic: "Sleep hygiene",
    title: "Building a steadier sleep routine",
    keywords: ["sleep", "rest", "tired", "insomnia", "bedtime", "night", "nap", "fatigue"],
    summary:
      "Consistent sleep timing is one of the strongest wellbeing habits associated with lower stress-risk estimates in the demo model.",
    tips: [
      "Aim for a similar sleep and wake time every day, including weekends.",
      "Keep the last hour before bed low-stimulation: dim lights, no work messages.",
      "If you cannot sleep after ~20 minutes, get up briefly and do something calm.",
    ],
  },
  {
    id: "work-breaks",
    topic: "Work breaks",
    title: "Breaking up heavy workload blocks",
    keywords: ["work", "workload", "busy", "deadline", "overload", "break", "focus", "burnout"],
    summary:
      "Dense, uninterrupted workload blocks are associated with higher stress-risk estimates. Short structured breaks help.",
    tips: [
      "Try a 50/10 rhythm: about 50 minutes of focus, then a 10 minute reset.",
      "Write down the next single task before stepping away, so returning is easy.",
      "Protect one short break that does not involve a screen.",
    ],
  },
  {
    id: "screen-breaks",
    topic: "Screen breaks",
    title: "Reducing long screen sessions",
    keywords: ["screen", "phone", "device", "scroll", "eyes", "digital", "laptop"],
    summary:
      "Long uninterrupted screen sessions often appear alongside elevated stress-risk estimates in the demo model.",
    tips: [
      "Use the 20-20-20 idea: every 20 minutes look ~20 feet away for 20 seconds.",
      "Batch notifications instead of reacting to each one.",
      "Keep a screen-free window before sleep where possible.",
    ],
  },
  {
    id: "physical-activity",
    topic: "Physical activity",
    title: "Light movement as a protective factor",
    keywords: ["exercise", "activity", "walk", "movement", "gym", "run", "steps", "fitness"],
    summary:
      "Regular light activity behaves as a protective factor in the model: it lowers the estimated stress-risk score.",
    tips: [
      "A 10-15 minute walk counts, especially outdoors and mid-day.",
      "Pair movement with an existing habit, e.g. a walk after lunch.",
      "Gentle stretching between work blocks helps release physical tension.",
    ],
  },
  {
    id: "breathing",
    topic: "Breathing exercises",
    title: "Short breathing resets",
    keywords: ["breathing", "breathe", "calm", "relax", "panic", "anxious", "hrv", "respiration"],
    summary:
      "Slow paced breathing is a simple self-regulation practice often linked with higher heart-rate variability.",
    tips: [
      "Box breathing: inhale 4, hold 4, exhale 4, hold 4 - repeat for 2 minutes.",
      "Extended exhale: inhale for 4, exhale for 6-8.",
      "Do it seated, shoulders relaxed, and stop if you feel light-headed.",
    ],
  },
  {
    id: "stress-management",
    topic: "General stress management",
    title: "Everyday stress management basics",
    keywords: ["stress", "score", "risk", "manage", "cope", "overwhelmed", "pressure", "general"],
    summary:
      "Small, repeatable routines tend to matter more than occasional large changes when managing day-to-day pressure.",
    tips: [
      "Pick one habit to adjust this week rather than changing everything at once.",
      "Track how you feel alongside the score - your own experience matters most.",
      "Keep social contact in the week; connection is a well-known buffer.",
    ],
  },
  {
    id: "professional-support",
    topic: "When to seek professional support",
    title: "When to talk to a professional",
    keywords: ["help", "professional", "doctor", "therapist", "support", "crisis", "serious"],
    summary:
      "This prototype estimates stress-risk from lifestyle and physiological style inputs. It is not a medical device and cannot diagnose anything.",
    tips: [
      "If distress is persistent, worsening, or affecting daily functioning, speak with a qualified professional.",
      "If you feel unsafe or in crisis, contact local emergency services or a crisis line immediately.",
      "Bring your own description of what you are experiencing - not just an app score.",
    ],
  },
];

export const BASE_RECOMMENDATIONS: WellnessRecommendation[] = [
  {
    id: "rec-breaks",
    title: "Take regular breaks",
    description: "Short, scheduled pauses between work blocks help interrupt sustained load.",
    topic: "Work breaks",
  },
  {
    id: "rec-sleep",
    title: "Maintain a consistent sleep routine",
    description: "Similar sleep and wake times support steadier recovery signals.",
    topic: "Sleep hygiene",
  },
  {
    id: "rec-screen",
    title: "Reduce uninterrupted screen sessions",
    description: "Break long screen blocks with brief look-away or stand-up moments.",
    topic: "Screen breaks",
  },
  {
    id: "rec-activity",
    title: "Include light physical activity",
    description: "A brief daily walk or stretch acts as a protective factor in the model.",
    topic: "Physical activity",
  },
];

export function searchKnowledge(query: string, limit = 3): KnowledgeEntry[] {
  const q = query.toLowerCase();
  const scored = KNOWLEDGE_BASE.map((entry) => {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (q.includes(keyword)) score += 2;
    }
    if (q.includes(entry.topic.toLowerCase())) score += 3;
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    const fallback = KNOWLEDGE_BASE.find((entry) => entry.id === "stress-management");
    return fallback ? [fallback] : [];
  }
  return scored.slice(0, limit).map((item) => item.entry);
}
