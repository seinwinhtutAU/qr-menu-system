import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { StaffWorkbenchClient } from "@/components/staff/StaffWorkbenchClient";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <StaffWorkbenchClient
      user={{
        id: session.userId,
        name: session.name,
        username: session.username,
        role: session.role,
      }}
    />
  );
}
