import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { pickPrimaryDishFields, sanitizeDishTranslations } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  const includeUnavailable =
    req.nextUrl.searchParams.get("includeUnavailable") === "true";

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      items: {
        where: includeUnavailable ? undefined : undefined,
        orderBy: [{ createdAt: "asc" }],
      },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const translations = sanitizeDishTranslations(body.translations);
    const primary = pickPrimaryDishFields(
      body.name,
      body.description,
      translations
    );
    const name = primary.name;
    const categoryId = String(body.categoryId ?? "").trim();
    const description = primary.description;
    const tags = String(body.tags ?? "").trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
    const priceCents = Math.round(Number(body.priceCents));
    const isAvailable =
      body.isAvailable === undefined ? true : Boolean(body.isAvailable);

    if (!name || !categoryId || !Number.isFinite(priceCents) || priceCents < 0) {
      return NextResponse.json(
        { error: "Valid name, categoryId, and non-negative priceCents are required" },
        { status: 400 }
      );
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        categoryId,
        description,
        ...(Object.keys(translations).length > 0 ? { translations } : {}),
        priceCents,
        imageUrl,
        tags,
        isAvailable,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("Create menu item error:", error);
    return NextResponse.json(
      { error: "Failed to create menu item" },
      { status: 500 }
    );
  }
}
