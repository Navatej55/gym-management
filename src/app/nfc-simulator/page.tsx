import { connection } from "next/server";
import { getCurrentProfile, ROLE_HOME } from "@/lib/auth";
import { listKioskNfcCards } from "@/app/actions/nfc";
import { NfcSimulatorKiosk } from "@/components/nfc-simulator-kiosk";

export default async function NfcSimulatorPage() {
  await connection();
  const [profile, cards] = await Promise.all([
    getCurrentProfile(),
    listKioskNfcCards(),
  ]);

  const backHref = profile ? ROLE_HOME[profile.role] : "/login";
  const backLabel = profile ? "Back to Dashboard" : "Back to Login";

  return (
    <NfcSimulatorKiosk
      cards={cards}
      backHref={backHref}
      backLabel={backLabel}
    />
  );
}
