import { Sparkles } from "lucide-react";

import { StressBadge } from "@/components/stress/cards";
import { StressGauge } from "@/components/stress/StressGauge";
import { generateExplanation } from "@/services/stressEngine";
import type { StressPrediction } from "@/types/stress";

export function PredictionSummary({
  prediction,
  compact = false,
}: {
  prediction: StressPrediction;
  compact?: boolean;
}) {
  const explanation = generateExplanation(prediction);

  return (
    <div
      className={
        compact
          ? "grid gap-5 justify-items-center text-center"
          : "grid gap-6 md:grid-cols-[auto_1fr] md:items-center"
      }
    >
      <StressGauge score={prediction.stressScore} size={compact ? 170 : 210} />
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <StressBadge level={prediction.stressLevel} />
          <span className="text-sm text-muted-foreground">
            {prediction.confidence}% model confidence
          </span>
          <span className="text-xs text-muted-foreground">
            · {prediction.source === "demo-engine" ? "Demo stress engine" : "Backend model"}
          </span>
        </div>
        <p className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{explanation.narrative}</span>
        </p>
        {!compact ? (
          <p className="text-xs text-muted-foreground">{explanation.disclaimer}</p>
        ) : null}
      </div>
    </div>
  );
}
