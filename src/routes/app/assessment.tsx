import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { DashboardCard, LoadingState } from "@/components/stress/cards";
import { PredictionSummary } from "@/components/stress/PredictionSummary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  FEATURE_META,
  FEATURE_ORDER,
  HIGH_STRESS_DEMO,
  LOW_STRESS_DEMO,
  sanitizeInput,
} from "@/services/stressEngine";
import { useApp } from "@/store/app-store";
import type { StressFeatureKey, StressInput, StressPrediction } from "@/types/stress";

export const Route = createFileRoute("/app/assessment")({
  head: () => ({
    meta: [
      { title: "Stress Assessment — StressSense AI" },
      {
        name: "description",
        content:
          "Adjust sleep, workload, screen time, HRV, EDA, heart rate, exercise and respiration to generate a deterministic stress-risk estimate.",
      },
      { property: "og:title", content: "Stress Assessment — StressSense AI" },
      {
        property: "og:description",
        content: "Interactive sliders feeding a deterministic, offline stress-risk model.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assessment,
});

function Assessment() {
  const { input, setInput, runPrediction } = useApp();
  const [draft, setDraft] = useState<StressInput>(input);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<StressPrediction | null>(null);
  const navigate = useNavigate();

  function update(key: StressFeatureKey, value: number) {
    const next = sanitizeInput({ ...draft, [key]: value });
    setDraft(next);
    setInput(next);
  }

  function loadPreset(preset: StressInput, label: string) {
    setDraft(preset);
    setInput(preset);
    toast.info(`${label} loaded`, { description: "Press Analyze Stress to score these values." });
  }

  function analyze() {
    setAnalyzing(true);
    window.setTimeout(() => {
      try {
        const prediction = runPrediction(draft);
        setResult(prediction);
        toast.success(`Analysis complete — ${prediction.stressLevel} risk`);
      } catch {
        toast.error("AI backend unavailable. Demo analysis is still available.");
      } finally {
        setAnalyzing(false);
      }
    }, 700);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Stress assessment</h1>
        <p className="mt-1 text-muted-foreground">
          Values run through the local demo stress engine — identical inputs always produce the
          identical result.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard
          title="Your signals"
          description="Slide or type a value for each input"
          className="lg:col-span-2"
        >
          <TooltipProvider delayDuration={150}>
            <div className="grid gap-6 sm:grid-cols-2">
              {FEATURE_ORDER.map((key) => {
                const meta = FEATURE_META[key];
                const value = draft[key];
                return (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Label htmlFor={`input-${key}`} className="cursor-help">
                            {meta.label} ({meta.unit})
                          </Label>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-60">{meta.tooltip}</TooltipContent>
                      </Tooltip>
                      <Input
                        id={`input-${key}`}
                        type="number"
                        className="h-8 w-24 text-right"
                        min={meta.min}
                        max={meta.max}
                        step={meta.step}
                        value={value}
                        onChange={(event) => update(key, Number(event.target.value))}
                        aria-label={`${meta.label} value in ${meta.unit}`}
                      />
                    </div>
                    <Slider
                      value={[value]}
                      min={meta.min}
                      max={meta.max}
                      step={meta.step}
                      onValueChange={([next]) => update(key, next ?? value)}
                      aria-label={`${meta.label} slider`}
                    />
                    <p className="text-xs text-muted-foreground">
                      Range {meta.min}–{meta.max} {meta.unit}
                    </p>
                  </div>
                );
              })}
            </div>
          </TooltipProvider>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={analyze} disabled={analyzing}>
              {analyzing ? "Analyzing…" : "Analyze Stress"}
            </Button>
            <Button
              variant="outline"
              onClick={() => loadPreset(HIGH_STRESS_DEMO, "High stress demo")}
              disabled={analyzing}
            >
              Load High Stress Demo
            </Button>
            <Button
              variant="outline"
              onClick={() => loadPreset(LOW_STRESS_DEMO, "Low stress demo")}
              disabled={analyzing}
            >
              Load Low Stress Demo
            </Button>
          </div>
        </DashboardCard>

        <DashboardCard title="Result" description="Latest prediction from this page">
          {analyzing ? (
            <LoadingState message="Analyzing your signals…" />
          ) : result ? (
            <div className="space-y-4">
              <PredictionSummary prediction={result} compact />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => navigate({ to: "/app/explainability" })}>
                  Why this prediction?
                </Button>
                <Button size="sm" variant="outline" onClick={() => navigate({ to: "/app/assistant" })}>
                  Ask the assistant
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Adjust your values and select <strong>Analyze Stress</strong> to generate an
              explainable estimate.
            </p>
          )}
        </DashboardCard>
      </div>
    </div>
  );
}
