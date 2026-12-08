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
      name?: string;
      categoryId?: string;
      description?: string;
      priceCents?: number;
      imageUrl?: string | null;
      tags?: string;
      isAvailable?: boolean;
    } = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { error: "Name cannot be empty" },
          { status: 400 }
        );
      }
      data.name = name;
    }
    if (body.categoryId !== undefined) data.categoryId = String(body.categoryId);
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.tags !== undefined) data.tags = String(body.tags).trim();
    if (body.imageUrl !== undefined) {
      data.imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
    }
    if (body.isAvailable !== undefined) data.isAvailable = Boolean(body.isAvailable);
    if (body.priceCents !== undefined) {
      const priceCents = Math.round(Number(body.priceCents));
      if (!Number.isFinite(priceCents) || priceCents < 0) {
        return NextResponse.json(
          { error: "priceCents must be a non-negative integer" },
          { status: 400 }
        );
      }
      data.priceCents = priceCents;
    }

    const item = await prisma.menuItem.update({
      where: { id },
      data,
    });
    return NextResponse.json({ item });
  } catch (error) {
    console.error("Update menu item error:", error);
    return NextResponse.json(
      { error: "Failed to update menu item" },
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
    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete menu item error:", error);
    return NextResponse.json(
      { error: "Failed to delete menu item" },
      { status: 500 }
    );
  }
}
