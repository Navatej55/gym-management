import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole(["manager"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}
