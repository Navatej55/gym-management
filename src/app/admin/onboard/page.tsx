import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { OnboardingHub } from "@/components/onboarding/onboarding-hub";
import type { Plan, Profile } from "@/types/database";

export default async function AdminOnboardPage() {
  await requireRole(["super_admin"]);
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
      canOnboardManager={true}
      plans={(plans as Plan[]) ?? []}
      trainers={(trainers as Array<Pick<Profile, "id" | "full_name" | "email">>) ?? []}
    />
  );
}
