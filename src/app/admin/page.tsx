import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminOverviewClient } from "@/components/dashboards/admin-overview";

export default async function AdminDashboardPage() {
  await requireRole(["super_admin"]);
  const supabase = await createClient();
  const todayStr = new Date().toISOString().split("T")[0];

  const [
    { data: profiles },
    { data: nfcs },
    { data: todayLogs },
    { data: payments },
  ] = await Promise.all([
    supabase.from("profiles").select("id, role, created_at").order("created_at"),
    supabase.from("nfc_cards").select("status"),
    supabase.from("attendance_logs").select("id").eq("date", todayStr),
    supabase
      .from("payments")
      .select("amount, status, memberships(plans(name))")
      .eq("status", "succeeded"),
  ]);

  const members = (profiles ?? []).filter((p) => p.role === "user");
  const trainers = (profiles ?? []).filter((p) => p.role === "trainer");
  const managers = (profiles ?? []).filter((p) => p.role === "manager");

  const activeNfc = (nfcs ?? []).filter((c) => c.status === "active").length;
  const suspendedNfc = (nfcs ?? []).filter((c) => c.status === "suspended").length;

  let totalRevenue = 0;
  const planRevenueMap = new Map<string, number>();

  for (const pay of payments ?? []) {
    const amt = Number(pay.amount ?? 0);
    totalRevenue += amt;
    const mem = Array.isArray(pay.memberships)
      ? pay.memberships[0]
      : pay.memberships;
    const planObj = mem
      ? Array.isArray(mem.plans)
        ? mem.plans[0]
        : mem.plans
      : null;
    const planName = (planObj as { name?: string } | null)?.name ?? "Other";
    planRevenueMap.set(planName, (planRevenueMap.get(planName) ?? 0) + amt);
  }

  const revenueByPlan = Array.from(planRevenueMap.entries()).map(
    ([name, revenue]) => ({ name, revenue })
  );

  // Group signups by date (cumulative)
  const dailyMap = new Map<string, number>();
  for (const m of members) {
    const day = m.created_at.split("T")[0];
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
  }
  const sortedDays = Array.from(dailyMap.keys()).sort();
  const signupsOverTime = sortedDays.reduce<Array<{ date: string; signups: number }>>(
    (acc, day) => {
      const prev = acc.length > 0 ? acc[acc.length - 1].signups : 0;
      acc.push({
        date: day.slice(5),
        signups: prev + (dailyMap.get(day) ?? 0),
      });
      return acc;
    },
    []
  );

  return (
    <AdminOverviewClient
      kpis={{
        totalMembers: members.length,
        activeNfc,
        suspendedNfc,
        totalTrainers: trainers.length,
        totalManagers: managers.length,
        todayCheckins: todayLogs?.length ?? 0,
        totalRevenue,
      }}
      revenueByPlan={revenueByPlan}
      signupsOverTime={signupsOverTime}
    />
  );
}
