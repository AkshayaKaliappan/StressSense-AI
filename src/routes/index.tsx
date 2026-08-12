import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Brain,
  ChartNoAxesColumn,
  HeartPulse,
  Lightbulb,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PrivacyBadge } from "@/components/stress/cards";
import { DISCLAIMER } from "@/services/stressEngine";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StressSense AI — Private, explainable stress-risk insights" },
      {
        name: "description",
        content:
          "Try StressSense AI: a privacy-first wellness prototype with explainable stress-risk scoring, GenAI insights and a federated learning simulation. Works fully offline in demo mode.",
      },
      { property: "og:title", content: "StressSense AI — Private, explainable stress-risk insights" },
      {
        property: "og:description",
        content:
          "Explainable stress-risk estimates, an AI wellness assistant and privacy-preserving federated learning simulation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const STEPS = [
  {
    icon: HeartPulse,
    title: "Local Data",
    description: "Lifestyle and physiological-style values stay on your device in demo mode.",
  },
  {
    icon: Brain,
    title: "AI Analysis",
    description: "A deterministic stress-risk model scores your signals and ranks contributors.",
  },
  {
    icon: Lock,
    title: "Privacy-Preserving FL",
    description: "Federated learning shares model updates instead of centralizing raw data.",
  },
  {
    icon: Lightbulb,
    title: "Personalized Wellness Insights",
    description: "Explainable factors turn into plain-language guidance and next steps.",
  },
];

const PIPELINE = [
  "Local Data",
  "AI Stress Analysis",
  "Federated Learning",
  "Explainable Prediction",
  "GenAI Insight",
];

function Landing() {
  const { signInDemo } = useApp();

  return (
    <main className="min-h-screen surface-gradient">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <span className="flex items-center gap-2 font-display text-lg font-semibold">
          <span aria-hidden="true">🧠</span> StressSense AI
        </span>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Sign In</Link>
          </Button>
          <Button asChild size="sm" onClick={signInDemo}>
            <Link to="/app/dashboard">Try Demo</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:pt-16">
        <div className="max-w-3xl">
          <PrivacyBadge label="Privacy-first wellness prototype" />
          <h1 className="mt-5 font-display text-4xl leading-tight font-semibold sm:text-6xl">
            StressSense AI
          </h1>
          <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
            AI-powered stress-risk insights with privacy at the core.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" onClick={signInDemo}>
              <Link to="/app/dashboard">
                <Sparkles className="size-4" aria-hidden="true" /> Try Demo
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/auth">Sign In</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href="#how-it-works">Learn How It Works</a>
            </Button>
          </div>
          <p className="mt-6 max-w-2xl text-sm text-muted-foreground">{DISCLAIMER}</p>
        </div>

        <Card className="mt-14 rounded-3xl border-border/70 shadow-[var(--shadow-lift)]">
          <CardContent className="p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold">System architecture</h2>
            <ol className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
              {PIPELINE.map((stage, index) => (
                <li key={stage} className="flex items-center gap-3 md:flex-1">
                  <span className="w-full rounded-xl border border-border/70 bg-secondary/50 px-4 py-3 text-center text-sm font-medium">
                    {stage}
                  </span>
                  {index < PIPELINE.length - 1 ? (
                    <span aria-hidden="true" className="text-muted-foreground">
                      →
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-16 px-5 pb-20">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">How it works</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Four steps, all running locally in demo mode — no dataset, Python backend or LLM key
          required.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <Card key={step.title} className="rounded-2xl border-border/70 shadow-[var(--shadow-soft)]">
              <CardContent className="space-y-3 p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-semibold text-primary">Step {index + 1}</p>
                <h3 className="text-base font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, label: "Local processing in demo mode" },
            { icon: ChartNoAxesColumn, label: "Explainable feature contributions" },
            { icon: Lock, label: "Federated architecture, no raw data centralized" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-sm"
            >
              <item.icon className="size-4 text-primary" aria-hidden="true" />
              {item.label}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 text-sm text-muted-foreground">
          <p>🧠 StressSense AI — college research prototype, demo mode enabled.</p>
          <p>Not a medical device. No diagnosis of any medical or mental-health condition.</p>
        </div>
      </footer>
    </main>
  );
}
