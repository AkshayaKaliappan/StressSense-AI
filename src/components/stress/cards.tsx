import { AlertTriangle, Inbox, Loader2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StressLevel, WellnessRecommendation } from "@/types/stress";

export function DashboardCard({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn("border-border/70 shadow-[var(--shadow-soft)] rounded-2xl", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {description ? <CardDescription className="mt-1">{description}</CardDescription> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "primary" | "calm" | "caution" | "alert" | "lavender";
}) {
  const toneClass: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    calm: "bg-calm/15 text-calm-foreground",
    caution: "bg-caution/20 text-caution-foreground",
    alert: "bg-alert/15 text-alert-foreground",
    lavender: "bg-lavender/15 text-lavender-foreground",
  };

  return (
    <Card className="rounded-2xl border-border/70 shadow-[var(--shadow-soft)]">
      <CardContent className="flex items-start gap-4 p-5">
        <span
          aria-hidden="true"
          className={cn("flex size-11 items-center justify-center rounded-xl", toneClass[tone])}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
          {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function StressBadge({ level }: { level: StressLevel }) {
  const styles: Record<StressLevel, string> = {
    Low: "bg-calm/20 text-calm-foreground border-calm/40",
    Moderate: "bg-caution/25 text-caution-foreground border-caution/40",
    High: "bg-alert/18 text-alert-foreground border-alert/40",
  };
  return (
    <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 font-medium", styles[level])}>
      {level}
    </Badge>
  );
}

export function PrivacyBadge({ label = "Privacy Protected" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-calm/40 bg-calm/15 px-3 py-1 text-xs font-medium text-calm-foreground">
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export function LoadingState({ message = "Loading…" }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 p-10 text-center"
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = "Something didn't load",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-caution/40 bg-caution/10 p-8 text-center">
      <AlertTriangle className="size-6 text-caution-foreground" aria-hidden="true" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border p-10 text-center">
      <Inbox className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function RecommendationCard({ recommendation }: { recommendation: WellnessRecommendation }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-secondary/40 p-4">
      <p className="text-sm font-semibold">{recommendation.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{recommendation.description}</p>
      <p className="mt-2 text-xs font-medium text-primary">{recommendation.topic}</p>
    </div>
  );
}

export function DatasetCard({
  name,
  focus,
  description,
  status,
  link,
  note,
}: {
  name: string;
  focus: string;
  description: string;
  status: string;
  link?: string;
  note?: string;
}) {
  return (
    <Card className="flex h-full flex-col rounded-2xl border-border/70 shadow-[var(--shadow-soft)]">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{name}</CardTitle>
          <Badge variant="secondary" className="rounded-full text-xs">
            {status}
          </Badge>
        </div>
        <CardDescription>{focus}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{description}</p>
          {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
        </div>
        {link ? (
          <Button asChild variant="outline" size="sm" className="w-fit">
            <a href={link} target="_blank" rel="noreferrer noopener">
              Official dataset page
            </a>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
