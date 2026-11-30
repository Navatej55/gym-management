import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PlansManagerClient } from "@/components/dashboards/plans-manager";
import type { Plan } from "@/types/database";

export default async function AdminPlansPage() {
  await requireRole(["super_admin"]);
  const supabase = await createClient();

  const { data: plans } = await supabase
    .from("plans")
    .select("*")
    .order("price", { ascending: true });

  return <PlansManagerClient plans={(plans as Plan[]) ?? []} />;
}
