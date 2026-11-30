import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole(["user"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}
