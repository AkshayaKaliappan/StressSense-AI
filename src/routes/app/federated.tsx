import { createFileRoute } from "@tanstack/react-router";

import { DashboardCard } from "@/components/stress/cards";
import { FederatedChart } from "@/components/stress/charts";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MODEL_COMPARISON } from "@/services/stressEngine";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/app/federated")({
  head: () => ({
    meta: [
      { title: "Federated Learning — StressSense AI" },
      {
        name: "description",
        content:
          "A clearly labelled demo simulation of privacy-preserving federated learning: 5 clients, 10 FedAvg rounds and a convergence chart.",
      },
      { property: "og:title", content: "Federated Learning — StressSense AI" },
      {
        property: "og:description",
        content: "FedAvg simulation with per-round client participation and global accuracy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Federated,
});

function Federated() {
  const { federatedRounds } = useApp();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">
            Privacy-Preserving Federated Learning
          </h1>
          <Badge className="rounded-full bg-caution/25 text-caution-foreground">
            DEMO SIMULATION
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Federated learning allows participating clients to train locally and share model updates
          rather than centralizing raw user data. The numbers on this page are a deterministic
          simulation — no real distributed training is running.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard title="Architecture" description="Simulated topology" className="lg:col-span-2">
          <pre className="overflow-x-auto rounded-xl bg-muted/60 p-4 text-xs leading-relaxed">
{`Client 1 ─┐
Client 2 ─┤
Client 3 ─┼→ Federated Server → Global Model
Client 4 ─┘
Client 5 ─┘`}
          </pre>
        </DashboardCard>

        <DashboardCard title="Setup" description="Simulation parameters">
          <dl className="space-y-2 text-sm">
            {[
              ["Clients", "5"],
              ["Rounds", "10"],
              ["Algorithm", "FedAvg"],
              ["Privacy", "Raw data not centralized"],
              ["Status", "Simulation"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </DashboardCard>
      </div>

      <DashboardCard
        title="Federated training convergence"
        description="Illustrative demo metrics, not research results"
      >
        <FederatedChart rounds={federatedRounds} />
      </DashboardCard>

      <DashboardCard title="Round detail" description="Client participation and accuracy per round">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Round</TableHead>
                <TableHead>Participating clients</TableHead>
                <TableHead>Local accuracy (per client)</TableHead>
                <TableHead>Global accuracy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {federatedRounds.map((round) => (
                <TableRow key={round.round}>
                  <TableCell className="font-medium">{round.round}</TableCell>
                  <TableCell>{round.participatingClients} / 5</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {round.clientAccuracies.map((accuracy) => accuracy.toFixed(2)).join(" · ")}
                  </TableCell>
                  <TableCell>{(round.globalAccuracy * 100).toFixed(1)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DashboardCard>

      <DashboardCard title="Model performance" description="Illustrative Demo Metrics">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <TableHead>Accuracy</TableHead>
                <TableHead>Precision</TableHead>
                <TableHead>Recall</TableHead>
                <TableHead>F1</TableHead>
                <TableHead>Communication cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MODEL_COMPARISON.map((row) => (
                <TableRow key={row.model}>
                  <TableCell className="font-medium">{row.model}</TableCell>
                  <TableCell>{row.accuracy.toFixed(3)}</TableCell>
                  <TableCell>{row.precision.toFixed(3)}</TableCell>
                  <TableCell>{row.recall.toFixed(3)}</TableCell>
                  <TableCell>{row.f1.toFixed(3)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {row.communicationCost}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="mt-4 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
          These are illustrative demo metrics for interface demonstration only. They are not
          measured research results.
        </p>
      </DashboardCard>

      <DashboardCard title="Research path" description="What a real implementation could use">
        <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          {[
            "PyTorch for model training",
            "Flower for federated orchestration",
            "CNN-BiLSTM over physiological windows",
            "FedAvg and FedProx aggregation",
            "Personalized FL with local fine-tuning",
            "SHAP for post-hoc explanations",
          ].map((item) => (
            <li key={item} className="rounded-xl border border-border/70 bg-secondary/40 px-4 py-2">
              {item}
            </li>
          ))}
        </ul>
      </DashboardCard>
    </div>
  );
}
