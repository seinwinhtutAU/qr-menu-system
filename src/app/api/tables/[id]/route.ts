import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { pickPrimaryText, sanitizeTextTranslations } from "@/lib/i18n";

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
    const data: Prisma.RestaurantTableUpdateInput = {};

    const hasTranslations = body.nameTranslations !== undefined;
    const nameTranslations = hasTranslations
      ? sanitizeTextTranslations(body.nameTranslations)
      : undefined;

    if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
    if (body.name !== undefined || hasTranslations) {
      const resolvedName = pickPrimaryText(body.name, nameTranslations ?? {});
      if (resolvedName) data.name = resolvedName;
    }
    if (nameTranslations !== undefined) {
      data.nameTranslations =
        Object.keys(nameTranslations).length > 0
          ? nameTranslations
          : Prisma.JsonNull;
    }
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
