"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  reassignTrainerAction,
  toggleNfcStatusAction,
} from "@/app/actions/management";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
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
import { formatTime } from "@/lib/utils";
import type { NfcStatus } from "@/types/database";

export interface ManagerPersonRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: "trainer" | "user";
  nfcId: string;
  nfcSerial: string;
  nfcStatus: NfcStatus;
  todayInTime: string | null;
  todayOutTime: string | null;
  membershipId: string | null;
  planName: string | null;
  trainerId: string | null;
  trainerName: string | null;
}

interface ManagerDashboardClientProps {
  trainers: ManagerPersonRow[];
  members: ManagerPersonRow[];
  ownTodayIn: string | null;
  ownTodayOut: string | null;
  onboardHref?: string;
}

export function ManagerDashboardClient({
  trainers,
  members,
  ownTodayIn,
  ownTodayOut,
  onboardHref = "/manager/onboard",
}: ManagerDashboardClientProps) {
  const [tab, setTab] = useState<"members" | "trainers">("members");
  const [search, setSearch] = useState("");
  const [nfcFilter, setNfcFilter] = useState<"all" | "active" | "suspended">("all");

  // NFC Confirmation Dialog
  const [nfcTarget, setNfcTarget] = useState<ManagerPersonRow | null>(null);
  const [nfcLoading, setNfcLoading] = useState(false);

  // Trainer Assignment Dialog
  const [assignTarget, setAssignTarget] = useState<ManagerPersonRow | null>(null);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>("");
  const [assignLoading, setAssignLoading] = useState(false);

  const filteredList = useMemo(() => {
    const source = tab === "members" ? members : trainers;
    return source.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.full_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.nfcSerial.toLowerCase().includes(q);
      const matchesNfc = nfcFilter === "all" || p.nfcStatus === nfcFilter;
      return matchesSearch && matchesNfc;
    });
  }, [tab, members, trainers, search, nfcFilter]);

  async function confirmNfcToggle() {
    if (!nfcTarget) return;
    const nextStatus: NfcStatus =
      nfcTarget.nfcStatus === "active" ? "suspended" : "active";
    setNfcLoading(true);
    const res = await toggleNfcStatusAction(nfcTarget.nfcId, nextStatus);
    setNfcLoading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(
      `${nfcTarget.full_name}'s NFC pass is now ${nextStatus.toUpperCase()}.`
    );
    setNfcTarget(null);
  }

  async function handleAssignTrainer() {
    if (!assignTarget?.membershipId) return;
    setAssignLoading(true);
    const res = await reassignTrainerAction(
      assignTarget.membershipId,
      selectedTrainerId || null
    );
    setAssignLoading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Trainer assignment updated.");
    setAssignTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manager Operations
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage trainers, members, NFC access, and trainer assignments.
          </p>
        </div>
        <Link href={onboardHref}>
          <Button>
            <UserPlus className="h-4 w-4" />
            Onboard Trainer / Member
          </Button>
        </Link>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Members</CardDescription>
            <CardTitle className="text-2xl">{members.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Trainers</CardDescription>
            <CardTitle className="text-2xl">{trainers.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Your In-Time Today</CardDescription>
            <CardTitle className="text-2xl font-mono text-emerald-400">
              {ownTodayIn ? formatTime(ownTodayIn) : "Not tapped"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Your Out-Time Today</CardDescription>
            <CardTitle className="text-2xl font-mono text-sky-400">
              {ownTodayOut ? formatTime(ownTodayOut) : ownTodayIn ? "On floor" : "—"}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Directory & Controls */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="inline-flex rounded-xl border border-border bg-background p-1 w-fit">
              <button
                type="button"
                onClick={() => setTab("members")}
                className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  tab === "members"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Users className="h-4 w-4" />
                Members ({members.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("trainers")}
                className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  tab === "trainers"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <UserCheck className="h-4 w-4" />
                Trainers ({trainers.length})
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
              <div className="relative">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
                <Input
                  placeholder="Search name, email, or NFC..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <Select
                value={nfcFilter}
                onChange={(e) =>
                  setNfcFilter(e.target.value as "all" | "active" | "suspended")
                }
                className="sm:w-40"
              >
                <option value="all">All NFC Status</option>
                <option value="active">Active NFC</option>
                <option value="suspended">Suspended NFC</option>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredList.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No matching records found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>NFC Serial</TableHead>
                  <TableHead>NFC Status</TableHead>
                  <TableHead>Today In / Out</TableHead>
                  {tab === "members" && <TableHead>Plan &amp; Trainer</TableHead>}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <p className="font-medium">{row.full_name}</p>
                      <p className="text-xs text-muted-foreground">{row.email}</p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.nfcSerial}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          row.nfcStatus === "active" ? "success" : "destructive"
                        }
                      >
                        {row.nfcStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <span className="text-emerald-400">
                        {row.todayInTime ? formatTime(row.todayInTime) : "—"}
                      </span>
                      {" / "}
                      <span className="text-sky-400">
                        {row.todayOutTime ? formatTime(row.todayOutTime) : "—"}
                      </span>
                    </TableCell>
                    {tab === "members" && (
                      <TableCell>
                        <p className="text-xs font-medium">
                          {row.planName ?? "No active plan"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Trainer: {row.trainerName ?? "Unassigned"}
                        </p>
                      </TableCell>
                    )}
                    <TableCell className="text-right space-x-2 whitespace-nowrap">
                      {tab === "members" && row.membershipId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAssignTarget(row);
                            setSelectedTrainerId(row.trainerId ?? "");
                          }}
                        >
                          Assign Trainer
                        </Button>
                      )}
                      {row.nfcId && (
                        <Button
                          variant={
                            row.nfcStatus === "active" ? "destructive" : "outline"
                          }
                          size="sm"
                          onClick={() => setNfcTarget(row)}
                        >
                          {row.nfcStatus === "active" ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5" />
                              Suspend NFC
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Reactivate
                            </>
                          )}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* NFC Suspend / Reactivate Confirmation Dialog */}
      <Dialog
        open={!!nfcTarget}
        onOpenChange={(open) => {
          if (!open) setNfcTarget(null);
        }}
      >
        {nfcTarget && (
          <>
            <DialogHeader>
              <DialogTitle>
                {nfcTarget.nfcStatus === "active"
                  ? "Suspend NFC Access?"
                  : "Reactivate NFC Access?"}
              </DialogTitle>
              <DialogDescription>
                {nfcTarget.nfcStatus === "active"
                  ? `${nfcTarget.full_name} (${nfcTarget.nfcSerial}) will immediately be denied entry at the NFC scanner.`
                  : `${nfcTarget.full_name} (${nfcTarget.nfcSerial}) will be able to mark attendance again.`}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNfcTarget(null)}>
                Cancel
              </Button>
              <Button
                variant={
                  nfcTarget.nfcStatus === "active" ? "destructive" : "default"
                }
                onClick={confirmNfcToggle}
                disabled={nfcLoading}
              >
                {nfcLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>

      {/* Assign / Reassign Trainer Dialog */}
      <Dialog
        open={!!assignTarget}
        onOpenChange={(open) => {
          if (!open) setAssignTarget(null);
        }}
      >
        {assignTarget && (
          <>
            <DialogHeader>
              <DialogTitle>Assign Trainer</DialogTitle>
              <DialogDescription>
                Choose a personal trainer for {assignTarget.full_name}.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="assign-trainer">Trainer</Label>
              <Select
                id="assign-trainer"
                value={selectedTrainerId}
                onChange={(e) => setSelectedTrainerId(e.target.value)}
              >
                <option value="">-- No trainer (unassign) --</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name} ({t.email})
                  </option>
                ))}
              </Select>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAssignTarget(null)}>
                Cancel
              </Button>
              <Button onClick={handleAssignTrainer} disabled={assignLoading}>
                {assignLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Assignment
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}
