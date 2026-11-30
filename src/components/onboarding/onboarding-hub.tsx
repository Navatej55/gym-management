"use client";

import { useState } from "react";
import { UserPlus, Users, UserCog } from "lucide-react";
import { MemberOnboardingWizard } from "@/components/onboarding/member-onboarding-wizard";
import { StaffOnboardingForm } from "@/components/onboarding/staff-onboarding-form";
import type { Plan, Profile } from "@/types/database";

interface OnboardingHubProps {
  canOnboardManager: boolean;
  plans: Plan[];
  trainers: Array<Pick<Profile, "id" | "full_name" | "email">>;
}

export function OnboardingHub({
  canOnboardManager,
  plans,
  trainers,
}: OnboardingHubProps) {
  const [tab, setTab] = useState<"member" | "staff">("member");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Onboarding</h1>
          <p className="text-sm text-muted-foreground">
            Register new members, trainers{canOnboardManager ? ", or managers" : ""} with automatic NFC provisioning.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setTab("member")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === "member"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Member Wizard
          </button>
          <button
            type="button"
            onClick={() => setTab("staff")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === "staff"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {canOnboardManager ? (
              <UserCog className="h-4 w-4" />
            ) : (
              <Users className="h-4 w-4" />
            )}
            {canOnboardManager ? "Trainer / Manager" : "Trainer"}
          </button>
        </div>
      </div>

      {tab === "member" ? (
        <MemberOnboardingWizard plans={plans} trainers={trainers} />
      ) : (
        <StaffOnboardingForm
          defaultRole="trainer"
          allowRoleSelect={canOnboardManager}
        />
      )}
    </div>
  );
}
