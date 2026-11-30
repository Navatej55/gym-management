"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Dumbbell,
  LogOut,
  Menu,
  X,
  Radio,
  LayoutDashboard,
  Users,
  UserCog,
  CreditCard,
  CalendarCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import type { Profile, UserRole } from "@/types/database";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  super_admin: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Managers", href: "/admin/managers", icon: UserCog },
    { label: "Trainers", href: "/admin/trainers", icon: Users },
    { label: "Members", href: "/admin/members", icon: Users },
    { label: "Plans", href: "/admin/plans", icon: CreditCard },
    { label: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
    { label: "Onboard", href: "/admin/onboard", icon: UserPlus },
    { label: "NFC Simulator", href: "/nfc-simulator", icon: Radio },
  ],
  manager: [
    { label: "Dashboard", href: "/manager", icon: LayoutDashboard },
    { label: "Attendance Lookup", href: "/manager/attendance", icon: CalendarCheck },
    { label: "Onboard", href: "/manager/onboard", icon: UserPlus },
    { label: "NFC Simulator", href: "/nfc-simulator", icon: Radio },
  ],
  trainer: [
    { label: "My Dashboard", href: "/trainer", icon: LayoutDashboard },
    { label: "NFC Simulator", href: "/nfc-simulator", icon: Radio },
  ],
  user: [], // Member has ONLY one screen and no other navigation items
};

const ROLE_BADGE_LABEL: Record<UserRole, string> = {
  super_admin: "Super Admin",
  manager: "Manager",
  trainer: "Trainer",
  user: "Member",
};

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ROLE_NAV[profile.role] ?? [];
  const isMember = profile.role === "user";

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar for non-member roles */}
      {!isMember && (
        <>
          {/* Mobile top bar */}
          <header className="md:hidden flex items-center justify-between border-b border-border bg-card px-4 py-3 sticky top-0 z-30">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Dumbbell className="h-4 w-4" />
              </div>
              <span className="font-bold tracking-tight">GymOS</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </header>

          {/* Sidebar drawer */}
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-border bg-card flex flex-col justify-between transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0",
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            )}
          >
            <div className="flex-1 overflow-y-auto">
              <div className="hidden md:flex items-center gap-3 px-5 py-5 border-b border-border/70">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-bold text-lg tracking-tight block leading-none">
                    GymOS
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Operations Suite
                  </span>
                </div>
              </div>

              <nav className="p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === pathname ||
                    (item.href !== "/admin" &&
                      item.href !== "/manager" &&
                      item.href !== "/trainer" &&
                      pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 border-t border-border/70 space-y-3">
              <div className="rounded-lg bg-background/70 p-3 border border-border/60">
                <p className="text-sm font-medium truncate">{profile.full_name}</p>
                <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                <Badge className="mt-2" variant="default">
                  {ROLE_BADGE_LABEL[profile.role]}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle showLabel />
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-start"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </aside>

          {mobileOpen && (
            <div
              className="fixed inset-0 z-30 bg-black/60 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
          )}
        </>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {isMember && (
          <header className="border-b border-border bg-card px-4 sm:px-6 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Dumbbell className="h-4 w-4" />
              </div>
              <span className="font-bold tracking-tight">GymOS</span>
              <Badge variant="success" className="ml-2">
                Member
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {profile.full_name}
              </span>
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </div>
          </header>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
