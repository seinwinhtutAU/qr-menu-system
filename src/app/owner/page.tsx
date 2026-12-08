import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { OwnerConsoleClient } from "@/components/owner/OwnerConsoleClient";

export const dynamic = "force-dynamic";

export default async function OwnerPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "OWNER") {
    redirect("/staff");
  }

  return (
    <OwnerConsoleClient
      user={{
        id: session.userId,
        name: session.name,
        username: session.username,
      }}
    />
  );
}
