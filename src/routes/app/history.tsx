import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { DashboardCard, EmptyState, StressBadge } from "@/components/stress/cards";
import { StressTrendChart } from "@/components/stress/charts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApp } from "@/store/app-store";
import type { StressLevel, TrendPoint } from "@/types/stress";

export const Route = createFileRoute("/app/history")({
  head: () => ({
    meta: [
      { title: "Stress History — StressSense AI" },
      {
        name: "description",
        content:
          "Review past stress-risk estimates with search, date and level filters, plus a trend chart and personalized pattern insights.",
      },
      { property: "og:title", content: "Stress History — StressSense AI" },
      {
        property: "og:description",
        content: "Filterable history table, trend chart and pattern-based wellness insights.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: History,
});

const INSIGHTS = [
  {
    title: "Sleep pattern",
    body: "The model detected a pattern associated with lower sleep and higher stress-risk estimates on recent days.",
  },
  {
    title: "Workload pattern",
    body: "Days with higher self-rated workload appear alongside higher estimates in this history window.",
  },
  {
    title: "Screen time pattern",
    body: "Longer uninterrupted screen sessions coincide with moderately raised estimates.",
  },
  {
    title: "Activity pattern",
    body: "Days including light physical activity are associated with lower estimates in the model.",
  },
];

function History() {
  const { history } = useApp();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<StressLevel | "all">("all");
  const [fromDate, setFromDate] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return history.filter((entry) => {
      const matchesSearch =
        term.length === 0 ||
        entry.topFactor.toLowerCase().includes(term) ||
        entry.date.includes(term) ||
        entry.stressLevel.toLowerCase().includes(term);
      const matchesLevel = level === "all" || entry.stressLevel === level;
      const matchesDate = fromDate.length === 0 || entry.date >= fromDate;
      return matchesSearch && matchesLevel && matchesDate;
    });
  }, [history, search, level, fromDate]);

  const trend: TrendPoint[] = useMemo(
    () =>
      [...filtered]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((entry) => ({ label: entry.date.slice(5), score: entry.stressScore })),
    [filtered],
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Stress history</h1>
        <p className="mt-1 text-muted-foreground">
          Every estimate produced in this demo session, plus seeded example days.
        </p>
      </header>

      <DashboardCard title="Trend over recorded days" description="Filtered results">
        {trend.length > 0 ? (
          <StressTrendChart data={trend} />
        ) : (
          <EmptyState title="No matching records" message="Adjust the filters to see entries." />
        )}
      </DashboardCard>

      <DashboardCard title="Records" description="Search and filter your estimates">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="history-search">Search</Label>
            <Input
              id="history-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Factor, level or date"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="history-date">From date</Label>
            <Input
              id="history-date"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="history-level">Level</Label>
            <Select value={level} onValueChange={(value) => setLevel(value as StressLevel | "all")}>
              <SelectTrigger id="history-level">
                <SelectValue placeholder="All levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All levels</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Moderate">Moderate</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          {filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Stress score</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Top factor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.date}</TableCell>
                    <TableCell>{entry.stressScore}%</TableCell>
                    <TableCell>
                      <StressBadge level={entry.stressLevel} />
                    </TableCell>
                    <TableCell>{entry.topFactor}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              title="Nothing to show"
              message="No records match the current search or filters."
            />
          )}
        </div>
      </DashboardCard>

      <DashboardCard
        title="Personalized insights"
        description="Patterns observed by the demo model — associations, not causes"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {INSIGHTS.map((insight) => (
            <div key={insight.title} className="rounded-2xl border border-border/70 bg-secondary/40 p-4">
              <p className="text-sm font-semibold">{insight.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{insight.body}</p>
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
}
