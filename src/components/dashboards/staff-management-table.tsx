"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, Loader2, Power, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  toggleProfileActiveAction,
  updateStaffProfileAction,
} from "@/app/actions/management";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { Profile } from "@/types/database";

export interface StaffRow extends Profile {
  nfcSerial: string;
  nfcStatus: string;
  todayInTime: string | null;
}

interface StaffManagementTableProps {
  title: string;
  roleLabel: string;
  rows: StaffRow[];
}

export function StaffManagementTable({
  title,
  roleLabel,
  rows,
}: StaffManagementTableProps) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<StaffRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [instagram, setInstagram] = useState("");
  const [isActive, setIsActive] = useState(true);

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      r.full_name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.nfcSerial.toLowerCase().includes(q)
    );
  });

  function openEdit(row: StaffRow) {
    setEditing(row);
    setFullName(row.full_name);
    setPhone(row.phone ?? "");
    setWhatsapp(row.whatsapp ?? "");
    setAddress(row.address ?? "");
    setInstagram(row.instagram ?? "");
    setIsActive(row.is_active);
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    const res = await updateStaffProfileAction(editing.id, {
      full_name: fullName,
      phone,
      whatsapp,
      address,
      instagram,
      is_active: isActive,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(`${roleLabel} updated.`);
    setEditing(null);
  }

  async function handleToggleActive(row: StaffRow) {
    const res = await toggleProfileActiveAction(row.id, !row.is_active);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(
      `${row.full_name} is now ${!row.is_active ? "active" : "deactivated"}.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">
            Manage {roleLabel.toLowerCase()} profiles, NFC serials, and status.
          </p>
        </div>
        <Link href="/admin/onboard">
          <Button>
            <UserPlus className="h-4 w-4" />
            Add {roleLabel}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle>
            All {roleLabel}s ({filtered.length})
          </CardTitle>
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
            <Input
              placeholder="Search name, email, or NFC..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-full sm:w-64"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No {roleLabel.toLowerCase()}s found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>NFC Serial</TableHead>
                  <TableHead>Today In-Time</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <p className="font-medium">{row.full_name}</p>
                      <p className="text-xs text-muted-foreground">{row.email}</p>
                    </TableCell>
                    <TableCell className="text-xs">{row.phone ?? "—"}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.nfcSerial}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-emerald-400">
                      {row.todayInTime ? formatTime(row.todayInTime) : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.is_active ? "success" : "destructive"}>
                        {row.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2 whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(row)}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant={row.is_active ? "destructive" : "outline"}
                        size="sm"
                        onClick={() => handleToggleActive(row)}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {row.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        {editing && (
          <>
            <DialogHeader>
              <DialogTitle>Edit {roleLabel}</DialogTitle>
              <DialogDescription>{editing.email}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp</Label>
                  <Input
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Address</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Instagram</Label>
                <Input
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 text-sm pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-lime-400"
                />
                Account Active
              </label>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}
