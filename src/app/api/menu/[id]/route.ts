import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { pickPrimaryDishFields, sanitizeDishTranslations } from "@/lib/i18n";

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
    const data: Prisma.MenuItemUpdateInput = {};

    const hasTranslations = body.translations !== undefined;
    const translations = hasTranslations
      ? sanitizeDishTranslations(body.translations)
      : undefined;

    if (body.name !== undefined || hasTranslations) {
      const primary = pickPrimaryDishFields(
        body.name,
        body.description,
        translations ?? {}
      );
      if (!primary.name) {
        return NextResponse.json(
          { error: "Name cannot be empty" },
          { status: 400 }
        );
      }
      data.name = primary.name;
      if (body.description !== undefined || hasTranslations) {
        data.description = primary.description;
      }
    } else if (body.description !== undefined) {
      data.description = String(body.description).trim();
    }

    if (translations !== undefined) {
      data.translations =
        Object.keys(translations).length > 0
          ? (translations as Prisma.InputJsonValue)
          : Prisma.JsonNull;
    }
    if (body.categoryId !== undefined) {
      data.category = { connect: { id: String(body.categoryId) } };
    }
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
