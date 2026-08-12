import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  DEFAULT_INPUT,
  predictStress,
  runFederatedSimulation,
} from "@/services/stressEngine";
import type {
  FederatedRound,
  StressHistoryEntry,
  StressInput,
  StressPrediction,
} from "@/types/stress";

export type ThemeMode = "light" | "dark" | "system";

export interface DemoUser {
  name: string;
  email: string;
  isDemo: boolean;
}

const DEMO_USER: DemoUser = {
  name: "Demo User",
  email: "demo@stresssense.ai",
  isDemo: true,
};

const SEED_HISTORY: StressHistoryEntry[] = [
  {
    id: "seed-1",
    date: "2026-08-11",
    stressScore: 72,
    stressLevel: "High",
    topFactor: "Sleep",
    source: "demo-engine",
  },
  {
    id: "seed-2",
    date: "2026-08-10",
    stressScore: 64,
    stressLevel: "Moderate",
    topFactor: "Workload",
    source: "demo-engine",
  },
  {
    id: "seed-3",
    date: "2026-08-09",
    stressScore: 48,
    stressLevel: "Moderate",
    topFactor: "Screen time",
    source: "demo-engine",
  },
  {
    id: "seed-4",
    date: "2026-08-08",
    stressScore: 31,
    stressLevel: "Low",
    topFactor: "Exercise",
    source: "demo-engine",
  },
];

interface AppState {
  user: DemoUser | null;
  signInDemo: () => void;
  signOut: () => void;
  input: StressInput;
  setInput: (input: StressInput) => void;
  prediction: StressPrediction;
  runPrediction: (input: StressInput) => StressPrediction;
  history: StressHistoryEntry[];
  clearHistory: () => void;
  federatedRounds: FederatedRound[];
  datasetMode: "demo" | "real";
  setDatasetMode: (mode: "demo" | "real") => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  backendAvailable: boolean;
}

const AppContext = createContext<AppState | null>(null);

const STORAGE_KEY = "stresssense.session.v1";

interface PersistedState {
  user: DemoUser | null;
  history: StressHistoryEntry[];
  theme: ThemeMode;
  datasetMode: "demo" | "real";
}

function readPersisted(): Partial<PersistedState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
  } catch {
    return {};
  }
}

function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [input, setInput] = useState<StressInput>(DEFAULT_INPUT);
  const [prediction, setPrediction] = useState<StressPrediction>(() => predictStress(DEFAULT_INPUT));
  const [history, setHistory] = useState<StressHistoryEntry[]>(SEED_HISTORY);
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [datasetMode, setDatasetModeState] = useState<"demo" | "real">("demo");
  const federatedRounds = useMemo(() => runFederatedSimulation(5, 10), []);

  useEffect(() => {
    const persisted = readPersisted();
    if (persisted.user) setUser(persisted.user);
    if (persisted.history && persisted.history.length > 0) setHistory(persisted.history);
    if (persisted.datasetMode) setDatasetModeState(persisted.datasetMode);
    const nextTheme = persisted.theme ?? "light";
    setThemeState(nextTheme);
    applyTheme(nextTheme);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const payload: PersistedState = { user, history, theme, datasetMode };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage unavailable - the app keeps working in memory */
    }
  }, [user, history, theme, datasetMode]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyTheme(next);
  }, []);

  const signInDemo = useCallback(() => setUser(DEMO_USER), []);
  const signOut = useCallback(() => setUser(null), []);

  const runPrediction = useCallback((next: StressInput) => {
    const result = predictStress(next);
    setInput(result.input);
    setPrediction(result);
    const topFactor = result.factors.find((f) => f.direction === "contributor")?.label ?? "Sleep";
    setHistory((prev) => [
      {
        id: `run-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        stressScore: result.stressScore,
        stressLevel: result.stressLevel,
        topFactor,
        source: result.source,
      },
      ...prev,
    ]);
    return result;
  }, []);

  const value = useMemo<AppState>(
    () => ({
      user,
      signInDemo,
      signOut,
      input,
      setInput,
      prediction,
      runPrediction,
      history,
      clearHistory: () => setHistory([]),
      federatedRounds,
      datasetMode,
      setDatasetMode: setDatasetModeState,
      theme,
      setTheme,
      backendAvailable: false,
    }),
    [
      user,
      signInDemo,
      signOut,
      input,
      prediction,
      runPrediction,
      history,
      federatedRounds,
      datasetMode,
      theme,
      setTheme,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}
