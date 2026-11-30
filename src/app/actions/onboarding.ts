"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PaymentMethod, UserRole } from "@/types/database";

export interface StaffOnboardingInput {
  role: "manager" | "trainer";
  fullName: string;
  email: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram?: string;
  tempPassword: string;
}

export async function onboardStaffAction(input: StaffOnboardingInput) {
  const caller = await getCurrentProfile();
  if (!caller) {
    return { error: "Unauthorized" };
  }

  if (input.role === "manager" && caller.role !== "super_admin") {
    return { error: "Only Super Admins can onboard managers." };
  }
  if (
    input.role === "trainer" &&
    caller.role !== "super_admin" &&
    caller.role !== "manager"
  ) {
    return { error: "Unauthorized to onboard trainers." };
  }

  const admin = createAdminClient();

  const { data: authData, error: authError } =
    await admin.auth.admin.createUser({
      email: input.email.trim().toLowerCase(),
      password: input.tempPassword,
      email_confirm: true,
      user_metadata: { full_name: input.fullName.trim() },
    });

  if (authError || !authData.user) {
    return { error: authError?.message || "Failed to create auth user." };
  }

  const userId = authData.user.id;

  const { error: profileError } = await admin.from("profiles").insert({
    id: userId,
    role: input.role as UserRole,
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    address: input.address.trim(),
    phone: input.phone.trim(),
    whatsapp: input.whatsapp.trim(),
    instagram: input.instagram?.trim() || null,
    is_active: true,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: profileError.message };
  }

  const { data: nfc } = await admin
    .from("nfc_cards")
    .select("serial_number")
    .eq("profile_id", userId)
    .single();

  revalidatePath("/admin");
  revalidatePath("/admin/managers");
  revalidatePath("/admin/trainers");
  revalidatePath("/manager");

  return {
    success: true,
    profileId: userId,
    serialNumber: nfc?.serial_number ?? "PENDING",
    email: input.email.trim().toLowerCase(),
    tempPassword: input.tempPassword,
  };
}

export interface MemberOnboardingInput {
  fullName: string;
  email: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram?: string;
  tempPassword: string;
  wantsTrainer: boolean;
  planId: string;
  trainerId: string | null; // "auto" or UUID or null
  paymentMethod: PaymentMethod;
}

export async function onboardMemberAction(input: MemberOnboardingInput) {
  const caller = await getCurrentProfile();
  if (!caller || (caller.role !== "super_admin" && caller.role !== "manager")) {
    return { error: "Unauthorized to onboard members." };
  }

  const admin = createAdminClient();

  // Fetch selected plan
  const { data: plan, error: planError } = await admin
    .from("plans")
    .select("*")
    .eq("id", input.planId)
    .single();

  if (planError || !plan) {
    return { error: "Selected plan not found." };
  }

  // Resolve trainer assignment if requested
  let assignedTrainerId: string | null = null;
  let assignedTrainerName: string | null = null;

  if (input.wantsTrainer) {
    if (input.trainerId && input.trainerId !== "auto") {
      assignedTrainerId = input.trainerId;
      const { data: t } = await admin
        .from("profiles")
        .select("full_name")
        .eq("id", assignedTrainerId)
        .single();
      assignedTrainerName = t?.full_name ?? null;
    } else {
      // Auto-assign trainer with fewest active memberships
      const { data: trainers } = await admin
        .from("profiles")
        .select("id, full_name")
        .eq("role", "trainer")
        .eq("is_active", true);

      if (trainers && trainers.length > 0) {
        const { data: activeMemberships } = await admin
          .from("memberships")
          .select("trainer_id")
          .eq("status", "active")
          .not("trainer_id", "is", null);

        const counts = new Map<string, number>();
        trainers.forEach((t) => counts.set(t.id, 0));
        activeMemberships?.forEach((m) => {
          if (m.trainer_id && counts.has(m.trainer_id)) {
            counts.set(m.trainer_id, (counts.get(m.trainer_id) ?? 0) + 1);
          }
        });

        let bestTrainer = trainers[0];
        let minCount = counts.get(bestTrainer.id) ?? 0;
        for (const t of trainers) {
          const c = counts.get(t.id) ?? 0;
          if (c < minCount) {
            minCount = c;
            bestTrainer = t;
          }
        }
        assignedTrainerId = bestTrainer.id;
        assignedTrainerName = bestTrainer.full_name;
      }
    }
  }

  // Create Auth User
  const { data: authData, error: authError } =
    await admin.auth.admin.createUser({
      email: input.email.trim().toLowerCase(),
      password: input.tempPassword,
      email_confirm: true,
      user_metadata: { full_name: input.fullName.trim() },
    });

  if (authError || !authData.user) {
    return { error: authError?.message || "Failed to create auth user." };
  }

  const userId = authData.user.id;

  // Create Profile (trigger creates NFC card)
  const { error: profileError } = await admin.from("profiles").insert({
    id: userId,
    role: "user",
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    address: input.address.trim(),
    phone: input.phone.trim(),
    whatsapp: input.whatsapp.trim(),
    instagram: input.instagram?.trim() || null,
    is_active: true,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: profileError.message };
  }

  // Create Membership
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.duration_days);

  const { data: membership, error: memError } = await admin
    .from("memberships")
    .insert({
      user_id: userId,
      plan_id: plan.id,
      trainer_id: assignedTrainerId,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
      status: "active",
    })
    .select("*")
    .single();

  if (memError || !membership) {
    await admin.auth.admin.deleteUser(userId);
    return { error: memError?.message || "Failed to create membership." };
  }

  // Record simulated payment
  const { error: payError } = await admin.from("payments").insert({
    membership_id: membership.id,
    method: input.paymentMethod,
    amount: plan.price,
    status: "succeeded",
  });

  if (payError) {
    return { error: payError.message };
  }

  // Fetch auto-generated NFC serial
  const { data: nfc } = await admin
    .from("nfc_cards")
    .select("serial_number")
    .eq("profile_id", userId)
    .single();

  revalidatePath("/admin");
  revalidatePath("/admin/members");
  revalidatePath("/manager");
  revalidatePath("/trainer");

  return {
    success: true,
    serialNumber: nfc?.serial_number ?? "PENDING",
    planName: plan.name,
    planPrice: plan.price,
    durationDays: plan.duration_days,
    trainerName: assignedTrainerName,
    email: input.email.trim().toLowerCase(),
    tempPassword: input.tempPassword,
  };
}
