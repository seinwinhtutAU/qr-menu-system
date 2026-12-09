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
    const data: Prisma.CategoryUpdateInput = {};

    const hasTranslations = body.nameTranslations !== undefined;
    const nameTranslations = hasTranslations
      ? sanitizeTextTranslations(body.nameTranslations)
      : undefined;

    if (body.name !== undefined || hasTranslations) {
      const resolvedName = pickPrimaryText(body.name, nameTranslations ?? {});
      if (!resolvedName) {
        return NextResponse.json(
          { error: "Category name cannot be empty" },
          { status: 400 }
        );
      }
      data.name = resolvedName;
    }
    if (nameTranslations !== undefined) {
      data.nameTranslations =
        Object.keys(nameTranslations).length > 0
          ? nameTranslations
          : Prisma.JsonNull;
    }
    if (body.sortOrder !== undefined) {
      data.sortOrder = Number(body.sortOrder) || 0;
    }

    const category = await prisma.category.update({
      where: { id },
      data,
    });
    return NextResponse.json({ category });
  } catch (error) {
    console.error("Update category error:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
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
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
