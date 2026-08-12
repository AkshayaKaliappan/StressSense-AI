import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Database,
  Gauge,
  LayoutDashboard,
  LogOut,
  MessageCircleHeart,
  Menu,
  Network,
  ShieldCheck,
  Settings as SettingsIcon,
  Sparkles,
  History as HistoryIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const NAV = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/assessment", label: "Stress Assessment", icon: Activity },
  { to: "/app/explainability", label: "Explainability", icon: Gauge },
  { to: "/app/assistant", label: "AI Assistant", icon: MessageCircleHeart },
  { to: "/app/history", label: "Stress History", icon: HistoryIcon },
  { to: "/app/federated", label: "Federated Learning", icon: Network },
  { to: "/app/datasets", label: "Datasets", icon: Database },
  { to: "/app/privacy", label: "Privacy", icon: ShieldCheck },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {NAV.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-2 text-xs">
      <span className="flex items-center gap-2 rounded-xl border border-calm/40 bg-calm/12 px-3 py-2 font-medium text-calm-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" /> Privacy Protected
      </span>
      <span className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-2 font-medium text-muted-foreground">
        <Sparkles className="size-3.5" aria-hidden="true" /> Demo Mode
      </span>
    </div>
  );
}

function DemoGate() {
  const { signInDemo } = useApp();
  return (
    <main className="surface-gradient flex min-h-screen items-center justify-center px-5">
      <div className="max-w-md rounded-3xl border border-border/70 bg-card p-8 text-center shadow-[var(--shadow-lift)]">
        <h1 className="font-display text-xl font-semibold">Start a demo session</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The dashboard runs entirely on the local demo engine. No account or backend needed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={signInDemo}>Continue with Demo</Button>
          <Button asChild variant="outline">
            <Link to="/auth">Go to sign in</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

function AppLayout() {
  const { user, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <DemoGate />;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar p-4 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 px-2 font-display text-base font-semibold">
          <span aria-hidden="true">🧠</span> StressSense AI
        </Link>
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <SidebarFooter />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-4">
                <SheetHeader className="p-0">
                  <SheetTitle className="flex items-center gap-2 font-display">
                    <span aria-hidden="true">🧠</span> StressSense AI
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex-1">
                  <NavLinks onNavigate={() => setMobileOpen(false)} />
                </div>
                <div className="mt-6">
                  <SidebarFooter />
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-display text-sm font-semibold lg:hidden">StressSense AI</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">{user.name}</span>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="size-4" aria-hidden="true" />
              <span className="ml-1 hidden sm:inline">Exit demo</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 lg:pb-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border/70 bg-background/95 backdrop-blur lg:hidden"
      >
        {NAV.slice(0, 5).map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col items-center gap-1 px-1 py-2 text-[10px] text-muted-foreground [&.active]:text-primary"
            activeProps={{ className: "active" }}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.label.split(" ")[0]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
