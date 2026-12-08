import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { canTransitionOrderStatus } from "@/lib/format";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const nextStatus = String(body.status ?? "").trim().toUpperCase();

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!canTransitionOrderStatus(existing.status, nextStatus)) {
      return NextResponse.json(
        {
          error: `Cannot transition order from ${existing.status} to ${nextStatus}`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: nextStatus,
        acceptedById: existing.acceptedById ?? auth.session.userId,
      },
      include: {
        table: true,
        items: true,
        acceptedBy: { select: { id: true, name: true, username: true } },
      },
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
