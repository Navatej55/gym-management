import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  StaffManagementTable,
  type StaffRow,
} from "@/components/dashboards/staff-management-table";
import type { Profile } from "@/types/database";

export default async function AdminTrainersPage() {
  await requireRole(["super_admin"]);
  const supabase = await createClient();
  const todayStr = new Date().toISOString().split("T")[0];

  const [{ data: trainers }, { data: nfcs }, { data: todayLogs }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("role", "trainer")
        .order("full_name"),
      supabase.from("nfc_cards").select("profile_id, serial_number, status"),
      supabase
        .from("attendance_logs")
        .select("profile_id, check_in")
        .eq("date", todayStr)
        .order("check_in", { ascending: false }),
    ]);

  const rows: StaffRow[] = ((trainers as Profile[]) ?? []).map((t) => {
    const nfc = nfcs?.find((n) => n.profile_id === t.id);
    const log = todayLogs?.find((l) => l.profile_id === t.id);
    return {
      ...t,
      nfcSerial: nfc?.serial_number ?? "—",
      nfcStatus: nfc?.status ?? "active",
      todayInTime: log?.check_in ?? null,
    };
  });

  return (
    <StaffManagementTable
      title="Trainers"
      roleLabel="Trainer"
      rows={rows}
    />
  );
}
