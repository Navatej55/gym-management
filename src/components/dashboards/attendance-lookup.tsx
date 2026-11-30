"use client";

import { useMemo, useState } from "react";
import { CalendarSearch } from "lucide-react";
import { AttendanceCalendar } from "@/components/attendance-calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime } from "@/lib/utils";
import type { AttendanceLog, Profile } from "@/types/database";

interface AttendanceLookupProps {
  profiles: Array<Pick<Profile, "id" | "full_name" | "email" | "role">>;
  logs: AttendanceLog[];
}

export function AttendanceLookup({ profiles, logs }: AttendanceLookupProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    profiles[0]?.id ?? ""
  );
  const [fromDate, setFromDate] = useState<string>(() =>
    new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0]
  );
  const [toDate, setToDate] = useState<string>(() =>
    new Date().toISOString().split("T")[0]
  );

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (selectedProfileId && l.profile_id !== selectedProfileId) return false;
      if (fromDate && l.date < fromDate) return false;
      if (toDate && l.date > toDate) return false;
      return true;
    });
  }, [logs, selectedProfileId, fromDate, toDate]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CalendarSearch className="h-6 w-6 text-primary" />
          Attendance Lookup
        </h1>
        <p className="text-sm text-muted-foreground">
          Inspect any member, trainer, or manager&apos;s attendance calendar and in/out timestamps.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="lookup-person">Person</Label>
            <Select
              id="lookup-person"
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.role})
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lookup-from">From Date</Label>
            <Input
              id="lookup-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lookup-to">To Date</Label>
            <Input
              id="lookup-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {selectedProfile && (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>{selectedProfile.full_name}</CardTitle>
                  <CardDescription>{selectedProfile.email}</CardDescription>
                </div>
                <Badge variant="outline" className="capitalize">
                  {selectedProfile.role.replace("_", " ")} •{" "}
                  {filteredLogs.length} sessions in range
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <AttendanceCalendar logs={filteredLogs} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>In / Out Timestamp Log</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredLogs.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No attendance records found in this date range.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>In Time</TableHead>
                      <TableHead>Out Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{formatDate(log.date)}</TableCell>
                        <TableCell className="font-mono text-emerald-400">
                          {formatTime(log.check_in)}
                        </TableCell>
                        <TableCell className="font-mono text-sky-400">
                          {log.check_out ? formatTime(log.check_out) : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={log.check_out ? "secondary" : "success"}
                          >
                            {log.check_out ? "Completed" : "Open Session"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
