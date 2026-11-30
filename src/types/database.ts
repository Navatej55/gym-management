export type UserRole = "super_admin" | "manager" | "trainer" | "user";
export type NfcStatus = "active" | "suspended";
export type MembershipStatus = "active" | "expired" | "cancelled";
export type PaymentMethod = "card" | "cash";
export type PaymentStatus = "succeeded" | "pending" | "failed";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  is_active: boolean;
  created_at: string;
}

export interface NfcCard {
  id: string;
  profile_id: string;
  serial_number: string;
  status: NfcStatus;
  created_at: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  duration_days: number;
  description: string | null;
  includes_trainer: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  plan_id: string;
  trainer_id: string | null;
  start_date: string;
  end_date: string;
  status: MembershipStatus;
  created_at: string;
}

export interface Payment {
  id: string;
  membership_id: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  created_at: string;
}

export interface AttendanceLog {
  id: string;
  profile_id: string;
  nfc_id: string;
  check_in: string;
  check_out: string | null;
  date: string;
}

export interface ProfileWithNfc extends Profile {
  nfc_cards: NfcCard | NfcCard[] | null;
}

export interface MemberDetail extends Profile {
  nfc_cards: NfcCard | NfcCard[] | null;
  memberships: Array<
    Membership & {
      plans: Plan | null;
      trainer: Pick<Profile, "id" | "full_name" | "email"> | null;
    }
  >;
}
