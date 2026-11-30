"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { NfcStatus } from "@/types/database";

export async function updateStaffProfileAction(
  profileId: string,
  data: {
    full_name: string;
    phone: string;
    whatsapp: string;
    address: string;
    instagram?: string;
    is_active: boolean;
  }
) {
  const caller = await getCurrentProfile();
  if (!caller || caller.role !== "super_admin") {
    return { error: "Only Super Admins can edit staff profiles." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: data.full_name.trim(),
      phone: data.phone.trim(),
      whatsapp: data.whatsapp.trim(),
      address: data.address.trim(),
      instagram: data.instagram?.trim() || null,
      is_active: data.is_active,
    })
    .eq("id", profileId);

  if (error) return { error: error.message };

  revalidatePath("/admin");
  revalidatePath("/admin/managers");
  revalidatePath("/admin/trainers");
  return { success: true };
}

export async function toggleProfileActiveAction(
  profileId: string,
  isActive: boolean
) {
  const caller = await getCurrentProfile();
  if (!caller || caller.role !== "super_admin") {
    return { error: "Only Super Admins can change account status." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", profileId);

  if (error) return { error: error.message };

  revalidatePath("/admin");
  revalidatePath("/admin/managers");
  revalidatePath("/admin/trainers");
  return { success: true };
}

export async function toggleNfcStatusAction(
  nfcId: string,
  newStatus: NfcStatus
) {
  const caller = await getCurrentProfile();
  if (!caller || (caller.role !== "super_admin" && caller.role !== "manager")) {
    return { error: "Unauthorized to update NFC status." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("nfc_cards")
    .update({ status: newStatus })
    .eq("id", nfcId);

  if (error) return { error: error.message };

  revalidatePath("/admin");
  revalidatePath("/admin/members");
  revalidatePath("/admin/trainers");
  revalidatePath("/manager");
  return { success: true };
}

export async function reassignTrainerAction(
  membershipId: string,
  trainerId: string | null
) {
  const caller = await getCurrentProfile();
  if (!caller || (caller.role !== "super_admin" && caller.role !== "manager")) {
    return { error: "Unauthorized to assign trainers." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("memberships")
    .update({ trainer_id: trainerId || null })
    .eq("id", membershipId);

  if (error) return { error: error.message };

  revalidatePath("/manager");
  revalidatePath("/admin/members");
  revalidatePath("/trainer");
  return { success: true };
}

export async function upsertPlanAction(data: {
  id?: string;
  name: string;
  price: number;
  duration_days: number;
  description: string;
  includes_trainer: boolean;
  is_active: boolean;
}) {
  const caller = await getCurrentProfile();
  if (!caller || caller.role !== "super_admin") {
    return { error: "Only Super Admins can manage plans." };
  }

  const supabase = await createClient();
  if (data.id) {
    const { error } = await supabase
      .from("plans")
      .update({
        name: data.name.trim(),
        price: data.price,
        duration_days: data.duration_days,
        description: data.description.trim(),
        includes_trainer: data.includes_trainer,
        is_active: data.is_active,
      })
      .eq("id", data.id);

    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("plans").insert({
      name: data.name.trim(),
      price: data.price,
      duration_days: data.duration_days,
      description: data.description.trim(),
      includes_trainer: data.includes_trainer,
      is_active: data.is_active,
    });

    if (error) return { error: error.message };
  }

  revalidatePath("/admin/plans");
  revalidatePath("/admin/onboard");
  revalidatePath("/manager/onboard");
  return { success: true };
}

export async function deletePlanAction(planId: string) {
  const caller = await getCurrentProfile();
  if (!caller || caller.role !== "super_admin") {
    return { error: "Only Super Admins can delete plans." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("plans").delete().eq("id", planId);

  if (error) {
    return {
      error:
        "Cannot delete a plan with active memberships. Deactivate it instead.",
    };
  }

  revalidatePath("/admin/plans");
  return { success: true };
}
