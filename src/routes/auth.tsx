import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PrivacyBadge } from "@/components/stress/cards";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — StressSense AI" },
      {
        name: "description",
        content:
          "Sign in, create an account, or continue with demo access to explore StressSense AI's explainable stress-risk dashboard.",
      },
      { property: "og:title", content: "Sign in — StressSense AI" },
      {
        property: "og:description",
        content: "Demo access works instantly, no account or backend required.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { signInDemo } = useApp();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);

  function handleAccountAction(event: FormEvent, action: string) {
    event.preventDefault();
    setPending(true);
    toast.info("Cloud accounts are not connected", {
      description: `${action} needs a backend. Demo Mode is active and fully functional.`,
    });
    setPending(false);
  }

  function continueWithDemo() {
    signInDemo();
    toast.success("Demo Mode active", { description: "Signed in as Demo User." });
    void navigate({ to: "/app/dashboard" });
  }

  return (
    <main className="surface-gradient flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center gap-2 font-display text-lg font-semibold">
          <span aria-hidden="true">🧠</span> StressSense AI
        </Link>
        <Card className="rounded-3xl border-border/70 shadow-[var(--shadow-lift)]">
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Accounts require a connected backend. Demo access always works.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button className="w-full" size="lg" onClick={continueWithDemo}>
              Continue with Demo
            </Button>

            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
                <TabsTrigger value="forgot">Reset</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                <form className="space-y-4" onSubmit={(e) => handleAccountAction(e, "Sign in")}>
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" required placeholder="you@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" type="password" required placeholder="••••••••" />
                  </div>
                  <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
                    Sign In
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-4">
                <form className="space-y-4" onSubmit={(e) => handleAccountAction(e, "Sign up")}>
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Name</Label>
                    <Input id="signup-name" required placeholder="Your name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input id="signup-email" type="email" required placeholder="you@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input id="signup-password" type="password" required placeholder="••••••••" />
                  </div>
                  <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
                    Create account
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="forgot" className="mt-4">
                <form
                  className="space-y-4"
                  onSubmit={(e) => handleAccountAction(e, "Password reset")}
                >
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">Email</Label>
                    <Input id="forgot-email" type="email" required placeholder="you@example.com" />
                  </div>
                  <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
                    Send reset link
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="flex justify-center">
              <PrivacyBadge label="No data leaves this device in demo mode" />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
