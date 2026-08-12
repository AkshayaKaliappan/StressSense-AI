import { createFileRoute } from "@tanstack/react-router";

import { DashboardCard, DatasetCard } from "@/components/stress/cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/app/datasets")({
  head: () => ({
    meta: [
      { title: "Datasets — StressSense AI" },
      {
        name: "description",
        content:
          "WESAD, SWELL-KW, Dreaddit and DAIC-WOZ references, plus instructions for switching from demo mode to a real dataset backend.",
      },
      { property: "og:title", content: "Datasets — StressSense AI" },
      {
        property: "og:description",
        content: "Dataset references and the path from demo mode to a real WESAD pipeline.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Datasets,
});

const STEPS = [
  "Download WESAD from the official UCI page.",
  "Place the dataset in the backend data directory.",
  "Run preprocessing and physiological feature extraction.",
  "Train the model (for example a CNN-BiLSTM).",
  "Start the FastAPI backend.",
  "Connect the dashboard to the backend endpoint.",
];

function Datasets() {
  const { datasetMode, setDatasetMode } = useApp();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Datasets</h1>
        <p className="mt-1 text-muted-foreground">
          Nothing is downloaded or redistributed here — only official references.
        </p>
      </header>

      <DashboardCard
        title="Data source mode"
        description="Demo Mode uses the built-in deterministic engine"
        action={
          <div className="flex gap-1" role="group" aria-label="Dataset mode">
            <Button
              size="sm"
              variant={datasetMode === "demo" ? "default" : "outline"}
              onClick={() => setDatasetMode("demo")}
            >
              Demo Mode
            </Button>
            <Button
              size="sm"
              variant={datasetMode === "real" ? "default" : "outline"}
              onClick={() => setDatasetMode("real")}
            >
              Real Dataset Mode
            </Button>
          </div>
        }
      >
        {datasetMode === "demo" ? (
          <p className="text-sm text-muted-foreground">
            Demo Mode is active. All predictions, explanations and simulations run locally with no
            dataset, Python backend or LLM key.
          </p>
        ) : (
          <div className="space-y-3">
            <Badge className="rounded-full bg-caution/25 text-caution-foreground">
              WESAD is not connected. Demo Mode is active.
            </Badge>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              {STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground">
              Target pipeline: WESAD → preprocessing → physiological feature extraction → CNN-BiLSTM
              → federated learning → XAI → RAG/LLM → UI.
            </p>
          </div>
        )}
      </DashboardCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <DatasetCard
          name="WESAD"
          focus="Physiological stress detection"
          description="Wearable chest and wrist signals (ECG, EDA, respiration, temperature) recorded during baseline, stress and amusement conditions."
          status="Not bundled"
          note="Not bundled in demo mode. Download it yourself from the official source."
          link="https://archive.ics.uci.edu/dataset/465/wesad"
        />
        <DatasetCard
          name="SWELL-KW"
          focus="Workplace / behavioural stress"
          description="Knowledge-work study combining computer interaction, facial expression and physiological signals under time pressure and interruptions."
          status="Reference"
          note="Request access through the dataset's official research page."
        />
        <DatasetCard
          name="Dreaddit"
          focus="Text-based stress"
          description="Social media posts annotated for stress, useful for extending the system with a text-analysis branch."
          status="Reference"
          note="Text branch is out of scope for the current demo engine."
        />
        <DatasetCard
          name="DAIC-WOZ"
          focus="Optional voice / video extension"
          description="Clinical-style interview recordings for multimodal research extensions. Requires an approved data-use agreement."
          status="Optional"
          note="Access is restricted; this prototype does not use it."
        />
      </div>
    </div>
  );
}
