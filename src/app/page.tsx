import { redirect } from "next/navigation";
import { getCurrentProfile, ROLE_HOME } from "@/lib/auth";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(ROLE_HOME[profile.role]);
  }
  redirect("/login");
}
