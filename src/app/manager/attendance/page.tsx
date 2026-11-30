import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AttendanceLookup } from "@/components/dashboards/attendance-lookup";
import type { AttendanceLog, Profile } from "@/types/database";

export default async function ManagerAttendancePage() {
  await requireRole(["manager"]);
  const supabase = await createClient();

  const [{ data: profiles }, { data: logs }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .in("role", ["manager", "trainer", "user"])
      .order("full_name"),
    supabase
      .from("attendance_logs")
      .select("*")
      .order("check_in", { ascending: false }),
  ]);

  return (
    <AttendanceLookup
      profiles={
        (profiles as Array<Pick<Profile, "id" | "full_name" | "email" | "role">>) ?? []
      }
      logs={(logs as AttendanceLog[]) ?? []}
    />
  );
}
