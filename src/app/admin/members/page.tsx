import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  ManagerDashboardClient,
  type ManagerPersonRow,
} from "@/components/dashboards/manager-dashboard";
import type { NfcStatus } from "@/types/database";

export default async function AdminMembersPage() {
  const profile = await requireRole(["super_admin"]);
  const supabase = await createClient();
  const todayStr = new Date().toISOString().split("T")[0];

  const [{ data: profiles }, { data: nfcs }, { data: memberships }, { data: todayLogs }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .in("role", ["trainer", "user"])
        .order("full_name"),
      supabase.from("nfc_cards").select("*"),
      supabase
        .from("memberships")
        .select("id, user_id, trainer_id, status, plans(name)")
        .eq("status", "active"),
      supabase
        .from("attendance_logs")
        .select("*")
        .eq("date", todayStr)
        .order("check_in", { ascending: false }),
    ]);

  const trainerMap = new Map<string, string>();
  (profiles ?? []).forEach((p) => {
    if (p.role === "trainer") trainerMap.set(p.id, p.full_name);
  });

  const rows: ManagerPersonRow[] = (profiles ?? []).map((p) => {
    const nfc = nfcs?.find((n) => n.profile_id === p.id);
    const mem = memberships?.find((m) => m.user_id === p.id);
    const log = todayLogs?.find((l) => l.profile_id === p.id);
    const planObj = Array.isArray(mem?.plans) ? mem?.plans[0] : mem?.plans;

    return {
      id: p.id,
      full_name: p.full_name,
      email: p.email,
      phone: p.phone,
      role: p.role as "trainer" | "user",
      nfcId: nfc?.id ?? "",
      nfcSerial: nfc?.serial_number ?? "—",
      nfcStatus: (nfc?.status as NfcStatus) ?? "active",
      todayInTime: log?.check_in ?? null,
      todayOutTime: log?.check_out ?? null,
      membershipId: mem?.id ?? null,
      planName: (planObj as { name?: string } | null)?.name ?? null,
      trainerId: mem?.trainer_id ?? null,
      trainerName: mem?.trainer_id ? trainerMap.get(mem.trainer_id) ?? null : null,
    };
  });

  const ownTodayLog = todayLogs?.find((l) => l.profile_id === profile.id);

  return (
    <ManagerDashboardClient
      trainers={rows.filter((r) => r.role === "trainer")}
      members={rows.filter((r) => r.role === "user")}
      ownTodayIn={ownTodayLog?.check_in ?? null}
      ownTodayOut={ownTodayLog?.check_out ?? null}
      onboardHref="/admin/onboard"
    />
  );
}
