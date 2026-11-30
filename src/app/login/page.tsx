"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Dumbbell, KeyRound, Loader2, Radio, ShieldCheck, UserCheck, Users, User } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import type { UserRole } from "@/types/database";

const ROLE_HOME: Record<UserRole, string> = {
  super_admin: "/admin",
  manager: "/manager",
  trainer: "/trainer",
  user: "/member",
};

const DEMO_ACCOUNTS = [
  {
    role: "Super Admin",
    email: "admin@gymos.demo",
    password: "Demo@1234",
    icon: ShieldCheck,
    accent: "text-lime-400 border-lime-500/30 bg-lime-500/10",
  },
  {
    role: "Manager",
    email: "manager@gymos.demo",
    password: "Demo@1234",
    icon: UserCheck,
    accent: "text-sky-400 border-sky-500/30 bg-sky-500/10",
  },
  {
    role: "Trainer",
    email: "trainer@gymos.demo",
    password: "Demo@1234",
    icon: Users,
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    role: "Member",
    email: "member@gymos.demo",
    password: "Demo@1234",
    icon: User,
    accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inactiveError = searchParams.get("error") === "inactive";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        toast.error(error?.message || "Invalid email or password");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_active, full_name")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        toast.error("Profile not found. Make sure seed.sql has been run.");
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      if (!profile.is_active) {
        toast.error("Your account has been deactivated. Contact a manager or admin.");
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      toast.success(`Welcome back, ${profile.full_name}`);
      const target = ROLE_HOME[profile.role as UserRole] ?? "/member";
      router.push(target);
      router.refresh();
    } catch {
      toast.error("Unexpected error signing in.");
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 relative">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle showLabel />
      </div>
      <div className="w-full max-w-4xl grid gap-6 lg:grid-cols-2 items-stretch">
        {/* Left: Login Form */}
        <Card className="border-border/80 bg-card/90 backdrop-blur flex flex-col justify-between">
          <div>
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  <Dumbbell className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold tracking-tight">
                    GymOS
                  </CardTitle>
                  <CardDescription>
                    Role-based gym operations &amp; NFC attendance
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {inactiveError && (
                <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                  This account is currently deactivated. Please contact an administrator.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@gymos.demo"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      Sign In
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </div>

          <div className="p-6 pt-0 border-t border-border/60 mt-4 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Front-desk check-in kiosk
            </span>
            <Link href="/nfc-simulator">
              <Button variant="outline" size="sm">
                <Radio className="h-3.5 w-3.5 text-primary" />
                Open NFC Simulator
              </Button>
            </Link>
          </div>
        </Card>

        {/* Right: Demo Credentials */}
        <Card className="border-border/80 bg-card/60">
          <CardHeader>
            <CardTitle className="text-lg">Demo Credentials</CardTitle>
            <CardDescription>
              Click any role below to auto-fill credentials, then press Sign In.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email, acc.password)}
                  className="w-full text-left rounded-xl border border-border/80 bg-background/60 p-3.5 transition-all hover:border-primary/50 hover:bg-secondary/50 cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border ${acc.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {acc.role}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground">
                        {acc.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-secondary px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
                      {acc.password}
                    </span>
                  </div>
                </button>
              );
            })}
            <p className="text-xs text-muted-foreground pt-2">
              All seeded accounts share the password{" "}
              <code className="rounded bg-secondary px-1.5 py-0.5 text-foreground font-mono">
                Demo@1234
              </code>
              .
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
