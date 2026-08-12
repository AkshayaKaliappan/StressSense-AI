import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { DashboardCard } from "@/components/stress/cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useApp, type ThemeMode } from "@/store/app-store";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — StressSense AI" },
      {
        name: "description",
        content:
          "Manage your demo profile, notification preferences, privacy options, dataset mode, theme and local data controls.",
      },
      { property: "og:title", content: "Settings — StressSense AI" },
      {
        property: "og:description",
        content: "Profile, notifications, privacy, demo mode, theme and data controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { user, theme, setTheme, datasetMode, setDatasetMode, clearHistory } = useApp();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Settings</h1>
        <p className="mt-1 text-muted-foreground">All preferences are stored locally on this device.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardCard title="Profile" description="Demo session identity">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Name</Label>
              <Input id="profile-name" defaultValue={user?.name ?? "Demo User"} readOnly />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" defaultValue={user?.email ?? ""} readOnly />
            </div>
            <p className="text-xs text-muted-foreground">
              Editable profiles require a connected backend account.
            </p>
          </div>
        </DashboardCard>

        <DashboardCard title="Notifications" description="Demo preferences, stored locally">
          <div className="space-y-4">
            {["Daily check-in reminder", "Weekly summary", "High-risk alerts"].map((label) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <Label htmlFor={label} className="font-normal">
                  {label}
                </Label>
                <Switch
                  id={label}
                  onCheckedChange={(checked) =>
                    toast.info(`${label} ${checked ? "enabled" : "disabled"} for this demo session.`)
                  }
                />
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard title="Privacy & demo mode" description="Data source and processing">
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="demo-mode" className="font-normal">
                Demo Mode (local engine)
              </Label>
              <Switch
                id="demo-mode"
                checked={datasetMode === "demo"}
                onCheckedChange={(checked) => setDatasetMode(checked ? "demo" : "real")}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {datasetMode === "demo"
                ? "Demo Mode active: predictions are computed locally."
                : "Real Dataset Mode selected, but WESAD is not connected. Demo Mode remains active as the fallback."}
            </p>
          </div>
        </DashboardCard>

        <DashboardCard title="Theme" description="Choose the appearance">
          <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
            <SelectTrigger aria-label="Theme">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
        </DashboardCard>

        <DashboardCard title="Data controls" description="Your locally stored history">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                clearHistory();
                toast.success("Local history cleared");
              }}
            >
              Clear local history
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                toast.info("Export is coming soon", {
                  description: "Backend-backed export will arrive with cloud accounts.",
                })
              }
            >
              Export data (Coming Soon)
            </Button>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
