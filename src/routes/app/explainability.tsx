import { createFileRoute } from "@tanstack/react-router";

import { DashboardCard, RecommendationCard } from "@/components/stress/cards";
import { FeatureImportanceChart } from "@/components/stress/charts";
import { Badge } from "@/components/ui/badge";
import { generateExplanation } from "@/services/stressEngine";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/app/explainability")({
  head: () => ({
    meta: [
      { title: "Explainability — StressSense AI" },
      {
        name: "description",
        content:
          "Why this prediction? See ranked model contributions, protective factors and a plain-language GenAI explanation of your stress-risk estimate.",
      },
      { property: "og:title", content: "Explainability — StressSense AI" },
      {
        property: "og:description",
        content: "Feature contributions, protective factors and a generated explanation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explainability,
});

function Explainability() {
  const { prediction } = useApp();
  const explanation = generateExplanation(prediction);
  const contributors = prediction.factors.filter((f) => f.direction === "contributor");
  const protective = prediction.factors.filter((f) => f.direction === "protective");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Why this prediction?</h1>
        <p className="mt-1 text-muted-foreground">
          These values represent model contribution, not proof of causation.
        </p>
      </header>

      <DashboardCard
        title="Feature contributions"
        description="Share of the total model contribution for the current estimate"
      >
        <FeatureImportanceChart factors={prediction.factors} height={340} />
      </DashboardCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardCard title="Model contributors" description="Raising the current estimate">
          <ul className="space-y-3">
            {contributors.map((factor) => (
              <li
                key={factor.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-secondary/40 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{factor.label}</p>
                  <p className="text-xs text-muted-foreground">
                    Current value {factor.value}
                    {factor.unit}
                  </p>
                </div>
                <Badge variant="outline" className="rounded-full">
                  {factor.share}% model contribution
                </Badge>
              </li>
            ))}
            {contributors.length === 0 ? (
              <li className="text-sm text-muted-foreground">No strong contributors detected.</li>
            ) : null}
          </ul>
        </DashboardCard>

        <DashboardCard title="Protective factors" description="Lowering the current estimate">
          <ul className="space-y-3">
            {protective.map((factor) => (
              <li
                key={factor.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-calm/40 bg-calm/12 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{factor.label}</p>
                  <p className="text-xs text-muted-foreground">
                    Current value {factor.value}
                    {factor.unit}
                  </p>
                </div>
                <Badge variant="outline" className="rounded-full">
                  {factor.share}% model contribution
                </Badge>
              </li>
            ))}
            {protective.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No strong protective factors detected in these values.
              </li>
            ) : null}
          </ul>
        </DashboardCard>
      </div>

      <DashboardCard
        title="AI explanation"
        description="Generated locally from level, score, confidence and factors"
      >
        <p className="font-medium">{explanation.headline}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{explanation.narrative}</p>

        <h3 className="mt-6 text-sm font-semibold">Suggested next steps</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {explanation.recommendations.map((recommendation) => (
            <RecommendationCard key={recommendation.id} recommendation={recommendation} />
          ))}
        </div>

        <p className="mt-6 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
          {explanation.disclaimer} These values represent model contribution, not proof of
          causation.
        </p>
      </DashboardCard>
    </div>
  );
}
