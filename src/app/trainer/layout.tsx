import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole(["trainer"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}
