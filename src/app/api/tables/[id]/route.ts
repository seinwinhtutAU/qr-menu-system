import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const data: {
      code?: string;
      name?: string;
      seats?: number;
      isActive?: boolean;
    } = {};

    if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.seats !== undefined) data.seats = Math.max(1, Number(body.seats) || 4);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

    const table = await prisma.restaurantTable.update({
      where: { id },
      data,
    });
    return NextResponse.json({ table });
  } catch (error) {
    console.error("Update table error:", error);
    return NextResponse.json(
      { error: "Failed to update table" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  try {
    const orderCount = await prisma.order.count({ where: { tableId: id } });
    if (orderCount > 0) {
      // Soft-deactivate if orders exist to preserve historical receipts
      const table = await prisma.restaurantTable.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({ table, deactivated: true });
    }
    await prisma.restaurantTable.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete table error:", error);
    return NextResponse.json(
      { error: "Failed to delete table" },
      { status: 500 }
    );
  }
}
