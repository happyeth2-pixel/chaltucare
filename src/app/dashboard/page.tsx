import { redirect } from "next/navigation";
import { homeFor, requireSession } from "@/lib/auth";

export default async function DashboardRedirect() {
  const session = await requireSession();
  redirect(homeFor(session.profile.role));
}
