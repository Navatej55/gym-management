import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { OnboardingHub } from "@/components/onboarding/onboarding-hub";
import type { Plan, Profile } from "@/types/database";

export default async function ManagerOnboardPage() {
  await requireRole(["manager"]);
  const supabase = await createClient();

  const [{ data: plans }, { data: trainers }] = await Promise.all([
    supabase.from("plans").select("*").eq("is_active", true).order("price"),
    supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "trainer")
      .eq("is_active", true)
      .order("full_name"),
  ]);

  return (
    <OnboardingHub
      canOnboardManager={false}
      plans={(plans as Plan[]) ?? []}
      trainers={(trainers as Array<Pick<Profile, "id" | "full_name" | "email">>) ?? []}
    />
  );
}
