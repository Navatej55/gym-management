"use client";

import { useState } from "react";
import { Clock, Eye, Mail, Phone, Radio, Users } from "lucide-react";
import { AttendanceCalendar } from "@/components/attendance-calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime } from "@/lib/utils";
import type { AttendanceLog, Plan, Profile } from "@/types/database";

export interface TrainerStudentRow {
  profile: Profile;
  nfcSerial: string;
  nfcStatus: string;
  plan: Plan | null;
  membershipEndDate: string | null;
  logs: AttendanceLog[];
}

interface TrainerDashboardClientProps {
  ownLogs: AttendanceLog[];
  ownNfcSerial: string;
  students: TrainerStudentRow[];
}

export function TrainerDashboardClient({
  ownLogs,
  ownNfcSerial,
  students,
}: TrainerDashboardClientProps) {
  const [selectedStudent, setSelectedStudent] =
    useState<TrainerStudentRow | null>(null);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayOwnLog = ownLogs.find((l) => l.date === todayStr);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trainer Portal</h1>
          <p className="text-sm text-muted-foreground">
            Your shift attendance and assigned students (RLS-scoped).
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2">
          <Radio className="h-4 w-4 text-primary" />
          <span className="font-mono text-xs font-semibold">{ownNfcSerial}</span>
        </div>
      </div>

      {/* Prominent Shift Timestamps */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Today&apos;s In-Time</CardDescription>
            <CardTitle className="text-2xl font-mono text-emerald-400">
              {todayOwnLog ? formatTime(todayOwnLog.check_in) : "Not checked in"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Today&apos;s Out-Time</CardDescription>
            <CardTitle className="text-2xl font-mono text-sky-400">
              {todayOwnLog?.check_out
                ? formatTime(todayOwnLog.check_out)
                : todayOwnLog
                ? "On floor"
                : "—"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Assigned Students</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {students.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Assigned Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Assigned Students</CardTitle>
          <CardDescription>
            Click &ldquo;View&rdquo; to inspect a student&apos;s profile, plan, and attendance calendar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No students are currently assigned to you.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>NFC Serial</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Last Check-in</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s) => {
                  const latestLog = s.logs[0];
                  return (
                    <TableRow key={s.profile.id}>
                      <TableCell>
                        <p className="font-medium">{s.profile.full_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.profile.email}
                        </p>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {s.nfcSerial}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {s.plan?.name ?? "No active plan"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {latestLog
                          ? `${formatDate(latestLog.date)} • ${formatTime(
                              latestLog.check_in
                            )}`
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedStudent(s)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Own Attendance Calendar & Recent Logs */}
      <Card>
        <CardHeader>
          <CardTitle>My Attendance Calendar</CardTitle>
          <CardDescription>
            Your personal check-in and check-out history.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <AttendanceCalendar logs={ownLogs} />

          <div className="pt-4 border-t border-border/60">
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Recent Shift Timestamps
            </h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>In Time</TableHead>
                  <TableHead>Out Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ownLogs.slice(0, 7).map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{formatDate(log.date)}</TableCell>
                    <TableCell className="font-mono text-emerald-400">
                      {formatTime(log.check_in)}
                    </TableCell>
                    <TableCell className="font-mono text-sky-400">
                      {log.check_out ? formatTime(log.check_out) : "Active"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Student Detail Modal */}
      <Dialog
        open={!!selectedStudent}
        onOpenChange={(open) => {
          if (!open) setSelectedStudent(null);
        }}
      >
        {selectedStudent && (
          <div className="max-h-[85vh] overflow-y-auto pr-1 space-y-5">
            <DialogHeader>
              <DialogTitle>{selectedStudent.profile.full_name}</DialogTitle>
              <DialogDescription>
                NFC: {selectedStudent.nfcSerial} • Plan:{" "}
                {selectedStudent.plan?.name ?? "None"}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2 text-sm rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                {selectedStudent.profile.email}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                {selectedStudent.profile.phone ?? "—"} (WhatsApp:{" "}
                {selectedStudent.profile.whatsapp ?? "—"})
              </div>
              {selectedStudent.membershipEndDate && (
                <p className="text-xs text-muted-foreground pt-1">
                  Membership valid until{" "}
                  <span className="text-foreground font-medium">
                    {formatDate(selectedStudent.membershipEndDate)}
                  </span>
                </p>
              )}
            </div>

            <AttendanceCalendar
              title="Student Attendance"
              logs={selectedStudent.logs}
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
