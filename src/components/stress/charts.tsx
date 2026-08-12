import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { FederatedRound, StressFactor, TrendPoint } from "@/types/stress";

const COLORS = {
  primary: "oklch(0.62 0.125 253)",
  lavender: "oklch(0.74 0.1 296)",
  calm: "oklch(0.74 0.11 158)",
  caution: "oklch(0.82 0.12 82)",
  grid: "oklch(0.9 0.012 262)",
};

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  fontSize: 12,
};

export function StressTrendChart({ data }: { data: TrendPoint[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No trend data available yet.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COLORS.primary} stopOpacity={0.35} />
              <stop offset="100%" stopColor={COLORS.primary} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={COLORS.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, "Stress risk"]} />
          <Area
            type="monotone"
            dataKey="score"
            stroke={COLORS.primary}
            strokeWidth={2.5}
            fill="url(#trendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FeatureImportanceChart({
  factors,
  height = 300,
}: {
  factors: StressFactor[];
  height?: number;
}) {
  if (factors.length === 0) {
    return <p className="text-sm text-muted-foreground">Run an assessment to see contributions.</p>;
  }
  const data = factors.map((factor) => ({
    label: factor.label,
    share: factor.share,
    direction: factor.direction,
  }));

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={COLORS.grid} strokeDasharray="4 4" horizontal={false} />
          <XAxis
            type="number"
            unit="%"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <YAxis
            type="category"
            dataKey="label"
            width={90}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <Tooltip
            cursor={{ fill: "oklch(0.62 0.125 253 / 0.06)" }}
            contentStyle={tooltipStyle}
            formatter={(value) => [`${value}%`, "Model contribution"]}
          />
          <Bar dataKey="share" radius={[6, 6, 6, 6]} barSize={16}>
            {data.map((entry) => (
              <Cell
                key={entry.label}
                fill={entry.direction === "protective" ? COLORS.calm : COLORS.primary}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FederatedChart({ rounds }: { rounds: FederatedRound[] }) {
  const data = rounds.map((round) => ({
    round: `R${round.round}`,
    global: Number((round.globalAccuracy * 100).toFixed(1)),
    clientAverage: Number(
      (
        (round.clientAccuracies.reduce((sum, value) => sum + value, 0) /
          Math.max(round.clientAccuracies.length, 1)) *
        100
      ).toFixed(1),
    ),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid stroke={COLORS.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="round"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <YAxis
            domain={[60, 100]}
            unit="%"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, ""]} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="global"
            name="Global model"
            stroke={COLORS.primary}
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="clientAverage"
            name="Client average"
            stroke={COLORS.lavender}
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
