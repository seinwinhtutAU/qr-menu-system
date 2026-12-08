import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { generateOpaqueToken } from "@/lib/tokens";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  try {
    const table = await prisma.restaurantTable.update({
      where: { id },
      data: { activeSessionId: generateOpaqueToken() },
    });
    return NextResponse.json({ table });
  } catch (error) {
    console.error("Reset table session error:", error);
    return NextResponse.json(
      { error: "Failed to reset table session" },
      { status: 500 }
    );
  }
}
