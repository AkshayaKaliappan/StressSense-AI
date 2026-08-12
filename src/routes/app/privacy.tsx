import { createFileRoute } from "@tanstack/react-router";

import { DashboardCard, PrivacyBadge } from "@/components/stress/cards";
import { DISCLAIMER } from "@/services/stressEngine";

export const Route = createFileRoute("/app/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — StressSense AI" },
      {
        name: "description",
        content:
          "How StressSense AI handles data: local processing, federated architecture, minimal collection, explainable AI and honest limitations.",
      },
      { property: "og:title", content: "Privacy — StressSense AI" },
      {
        property: "og:description",
        content: "Local processing, federated architecture and honest privacy limitations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacy,
});

const POINTS = [
  ["Local processing", "In demo mode every prediction is computed in your browser."],
  ["Federated architecture", "The design shares model updates rather than raw records."],
  ["Raw data protection", "Your input values are never transmitted to a server in demo mode."],
  ["Explainable AI", "Every estimate is accompanied by ranked model contributions."],
  ["Minimal data collection", "Only the values you enter are stored, locally, for your history."],
];

function Privacy() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Privacy</h1>
        <p className="mt-1 text-muted-foreground">What this prototype does and does not do.</p>
      </header>

      <DashboardCard title="Privacy commitments" description="Applies to the current demo session">
        <ul className="space-y-3">
          {POINTS.map(([title, body]) => (
            <li key={title} className="rounded-2xl border border-border/70 bg-secondary/40 p-4">
              <p className="text-sm font-semibold">✓ {title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <PrivacyBadge />
        </div>
      </DashboardCard>

      <DashboardCard title="Important limitations" description="Please read before drawing conclusions">
        <p className="text-sm text-muted-foreground">
          Federated learning reduces the need to centralize raw data, but it is not by itself a
          guarantee of perfect privacy. Model updates can still leak information without additional
          protections such as secure aggregation or differential privacy.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">{DISCLAIMER}</p>
      </DashboardCard>
    </div>
  );
}
