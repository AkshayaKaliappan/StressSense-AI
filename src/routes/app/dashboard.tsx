import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Activity, BrainCircuit, Gauge, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { DashboardCard, MetricCard, PrivacyBadge } from "@/components/stress/cards";
import { FeatureImportanceChart, StressTrendChart } from "@/components/stress/charts";
import { PredictionSummary } from "@/components/stress/PredictionSummary";
import { Button } from "@/components/ui/button";
import { MONTH_TREND, WEEK_TREND, generateExplanation } from "@/services/stressEngine";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — StressSense AI" },
      {
        name: "description",
        content:
          "See your current stress-risk estimate, model confidence, 7 or 30 day trend and the strongest model factors at a glance.",
      },
      { property: "og:title", content: "Dashboard — StressSense AI" },
      {
        property: "og:description",
        content: "Stress-risk gauge, trend chart, top model factors and AI insight in one view.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { prediction } = useApp();
  const [range, setRange] = useState<"7" | "30">("7");
  const explanation = generateExplanation(prediction);
  const trend = range === "7" ? WEEK_TREND : MONTH_TREND;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Good morning 👋</h1>
        <p className="mt-1 text-muted-foreground">Here's your stress overview.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Current Stress Risk"
          value={`${prediction.stressScore}%`}
          hint="Demo engine estimate"
          icon={Activity}
          tone="primary"
        />
        <MetricCard
          label="Stress Level"
          value={prediction.stressLevel}
          hint="0–33 Low · 34–66 Moderate · 67–100 High"
          icon={Gauge}
          tone={
            prediction.stressLevel === "Low"
              ? "calm"
              : prediction.stressLevel === "Moderate"
                ? "caution"
                : "alert"
          }
        />
        <MetricCard
          label="Model Confidence"
          value={`${prediction.confidence}%`}
          hint="Deterministic demo model"
          icon={BrainCircuit}
          tone="lavender"
        />
        <MetricCard
          label="Privacy Status"
          value="Protected"
          hint="Local processing only"
          icon={ShieldCheck}
          tone="calm"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard
          title="Stress gauge"
          description="Current risk estimate and level"
          className="lg:col-span-1"
        >
          <PredictionSummary prediction={prediction} compact />
        </DashboardCard>

        <DashboardCard
          title="Stress trend"
          description={range === "7" ? "Last 7 days" : "Last 30 days"}
          className="lg:col-span-2"
          action={
            <div className="flex gap-1" role="group" aria-label="Trend range">
              <Button
                size="sm"
                variant={range === "7" ? "default" : "outline"}
                onClick={() => setRange("7")}
              >
                7 days
              </Button>
              <Button
                size="sm"
                variant={range === "30" ? "default" : "outline"}
                onClick={() => setRange("30")}
              >
                30 days
              </Button>
            </div>
          }
        >
          <StressTrendChart data={trend} />
        </DashboardCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard
          title="Top model factors"
          description="Relative model contribution, not causation"
          className="lg:col-span-2"
        >
          <FeatureImportanceChart factors={prediction.factors} />
        </DashboardCard>

        <div className="space-y-4">
          <DashboardCard title="AI insight" description="Generated from the current prediction">
            <p className="text-sm leading-relaxed text-muted-foreground">{explanation.narrative}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm" variant="secondary">
                <Link to="/app/explainability">See explainability</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/app/assessment">New assessment</Link>
              </Button>
            </div>
          </DashboardCard>

          <DashboardCard title="Privacy" description="How this session handles your data">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Local processing</li>
              <li>✓ Federated architecture</li>
              <li>✓ Explainable AI</li>
            </ul>
            <div className="mt-4">
              <PrivacyBadge />
            </div>
          </DashboardCard>
        </div>
      </div>
    </div>
  );
}
