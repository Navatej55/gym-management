import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AttendanceCalendar } from "@/components/attendance-calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AttendanceLog } from "@/types/database";

export default async function MemberDashboardPage() {
  const profile = await requireRole(["user"]);
  const supabase = await createClient();

  const [{ data: logs }, { data: nfc }] = await Promise.all([
    supabase
      .from("attendance_logs")
      .select("*")
      .eq("profile_id", profile.id)
      .order("check_in", { ascending: false }),
    supabase
      .from("nfc_cards")
      .select("serial_number, status")
      .eq("profile_id", profile.id)
      .maybeSingle(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            My Attendance
          </h1>
          <p className="text-sm text-muted-foreground">
            Click any highlighted day to view your check-in and check-out times.
          </p>
        </div>
        {nfc && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2">
            <span className="text-xs text-muted-foreground">NFC Pass:</span>
            <span className="font-mono text-xs font-semibold">
              {nfc.serial_number}
            </span>
            <Badge variant={nfc.status === "active" ? "success" : "destructive"}>
              {nfc.status}
            </Badge>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Attendance Calendar</CardTitle>
          <CardDescription>
            Green dates indicate days you checked in at the gym.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AttendanceCalendar logs={(logs as AttendanceLog[]) ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
