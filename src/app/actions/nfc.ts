"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTodayIstDate } from "@/lib/utils";
import type { NfcStatus, UserRole } from "@/types/database";

export interface TapResult {
  status: "in" | "out" | "denied";
  message: string;
  personName?: string;
  role?: UserRole;
  timestamp?: string;
  serialNumber?: string;
}

export async function tapNfcAction(rawSerial: string): Promise<TapResult> {
  const serial = rawSerial.trim().toUpperCase();
  if (!serial) {
    return {
      status: "denied",
      message: "Access denied: Please enter or select an NFC serial number.",
    };
  }

  const admin = createAdminClient();

  const { data: card, error } = await admin
    .from("nfc_cards")
    .select(
      "id, serial_number, status, profile_id, profiles!inner(id, full_name, role, is_active)"
    )
    .eq("serial_number", serial)
    .single();

  if (error || !card) {
    return {
      status: "denied",
      message: `Access denied: Unknown NFC serial "${serial}".`,
      serialNumber: serial,
    };
  }

  const profile = Array.isArray(card.profiles)
    ? card.profiles[0]
    : card.profiles;

  if (!profile) {
    return {
      status: "denied",
      message: "Access denied: Profile not found for this NFC card.",
      serialNumber: serial,
    };
  }

  if (card.status === "suspended" || !profile.is_active) {
    return {
      status: "denied",
      message:
        card.status === "suspended"
          ? "Access denied: This NFC card is suspended."
          : "Access denied: This account is deactivated.",
      personName: profile.full_name,
      role: profile.role as UserRole,
      serialNumber: serial,
    };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const today = getTodayIstDate();

  // Check if there's an open session today (check_out IS NULL)
  const { data: openLog } = await admin
    .from("attendance_logs")
    .select("id, check_in")
    .eq("profile_id", profile.id)
    .eq("date", today)
    .is("check_out", null)
    .order("check_in", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (openLog) {
    const { error: updateError } = await admin
      .from("attendance_logs")
      .update({ check_out: nowIso })
      .eq("id", openLog.id);

    if (updateError) {
      return {
        status: "denied",
        message: "Failed to record check-out: " + updateError.message,
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/attendance");
    revalidatePath("/manager");
    revalidatePath("/manager/attendance");
    revalidatePath("/trainer");
    revalidatePath("/member");

    return {
      status: "out",
      message: "Checked OUT successfully",
      personName: profile.full_name,
      role: profile.role as UserRole,
      timestamp: nowIso,
      serialNumber: serial,
    };
  }

  // Otherwise record an IN event
  const { error: insertError } = await admin.from("attendance_logs").insert({
    profile_id: profile.id,
    nfc_id: card.id,
    check_in: nowIso,
    date: today,
  });

  if (insertError) {
    return {
      status: "denied",
      message: "Failed to record check-in: " + insertError.message,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/attendance");
  revalidatePath("/manager");
  revalidatePath("/manager/attendance");
  revalidatePath("/trainer");
  revalidatePath("/member");

  return {
    status: "in",
    message: "Checked IN successfully",
    personName: profile.full_name,
    role: profile.role as UserRole,
    timestamp: nowIso,
    serialNumber: serial,
  };
}

export interface KioskNfcOption {
  serial_number: string;
  status: NfcStatus;
  full_name: string;
  role: UserRole;
}

export async function listKioskNfcCards(): Promise<KioskNfcOption[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return [];
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from("nfc_cards")
    .select("serial_number, status, profiles!inner(full_name, role)")
    .order("created_at", { ascending: true });

  if (!data) return [];

  return data.map((row) => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    return {
      serial_number: row.serial_number,
      status: row.status as NfcStatus,
      full_name: p?.full_name ?? "Unknown",
      role: (p?.role as UserRole) ?? "user",
    };
  });
}
