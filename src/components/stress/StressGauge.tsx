import { classifyStress } from "@/services/stressEngine";
import { cn } from "@/lib/utils";

const LEVEL_COLOR = {
  Low: "oklch(0.74 0.11 158)",
  Moderate: "oklch(0.82 0.12 82)",
  High: "oklch(0.7 0.13 22)",
} as const;

export function StressGauge({
  score,
  size = 220,
  label = "Stress risk",
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const safeScore = Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : 0;
  const level = classifyStress(safeScore);
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75;
  const progress = (safeScore / 100) * arc;

  return (
    <div
      className="flex flex-col items-center"
      role="img"
      aria-label={`${label}: ${safeScore} percent, ${level} level`}
    >
      <svg width={size} height={size * 0.82} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(135 ${size / 2} ${size / 2})`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arc} ${circumference}`}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={LEVEL_COLOR[level]}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${progress} ${circumference}`}
            className="transition-all duration-700 ease-out"
          />
        </g>
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          className="fill-foreground font-display"
          style={{ fontSize: size * 0.2, fontWeight: 600 }}
        >
          {safeScore}%
        </text>
        <text
          x="50%"
          y="62%"
          textAnchor="middle"
          className="fill-muted-foreground"
          style={{ fontSize: size * 0.07 }}
        >
          {level} risk
        </text>
      </svg>
      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
        {(["Low", "Moderate", "High"] as const).map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <span
              className={cn("size-2 rounded-full")}
              style={{ backgroundColor: LEVEL_COLOR[item] }}
              aria-hidden="true"
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
