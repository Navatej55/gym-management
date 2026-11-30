import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  TrainerDashboardClient,
  type TrainerStudentRow,
} from "@/components/dashboards/trainer-dashboard";
import type { AttendanceLog, Plan, Profile } from "@/types/database";

export default async function TrainerDashboardPage() {
  const profile = await requireRole(["trainer"]);
  const supabase = await createClient();

  const [{ data: ownLogs }, { data: ownNfc }, { data: memberships }] =
    await Promise.all([
      supabase
        .from("attendance_logs")
        .select("*")
        .eq("profile_id", profile.id)
        .order("check_in", { ascending: false }),
      supabase
        .from("nfc_cards")
        .select("serial_number")
        .eq("profile_id", profile.id)
        .maybeSingle(),
      supabase
        .from("memberships")
        .select("user_id, end_date, plans(*)")
        .eq("trainer_id", profile.id)
        .eq("status", "active"),
    ]);

  const studentIds = (memberships ?? []).map((m) => m.user_id);

  let students: TrainerStudentRow[] = [];
  if (studentIds.length > 0) {
    const [{ data: studentProfiles }, { data: studentNfcs }, { data: studentLogs }] =
      await Promise.all([
        supabase.from("profiles").select("*").in("id", studentIds),
        supabase
          .from("nfc_cards")
          .select("profile_id, serial_number, status")
          .in("profile_id", studentIds),
        supabase
          .from("attendance_logs")
          .select("*")
          .in("profile_id", studentIds)
          .order("check_in", { ascending: false }),
      ]);

    students = ((studentProfiles as Profile[]) ?? []).map((sp) => {
      const mem = memberships?.find((m) => m.user_id === sp.id);
      const nfc = studentNfcs?.find((n) => n.profile_id === sp.id);
      const logs = ((studentLogs as AttendanceLog[]) ?? []).filter(
        (l) => l.profile_id === sp.id
      );
      const planObj = Array.isArray(mem?.plans) ? mem?.plans[0] : mem?.plans;
      return {
        profile: sp,
        nfcSerial: nfc?.serial_number ?? "—",
        nfcStatus: nfc?.status ?? "active",
        plan: (planObj as Plan) ?? null,
        membershipEndDate: mem?.end_date ?? null,
        logs,
      };
    });
  }

  return (
    <TrainerDashboardClient
      ownLogs={(ownLogs as AttendanceLog[]) ?? []}
      ownNfcSerial={ownNfc?.serial_number ?? "—"}
      students={students}
    />
  );
}
