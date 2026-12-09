import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { generateOpaqueToken } from "@/lib/tokens";
import { pickPrimaryText, sanitizeTextTranslations } from "@/lib/i18n";

export async function GET() {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const tables = await prisma.restaurantTable.findMany({
    orderBy: [{ code: "asc" }],
    include: {
      orders: {
        where: {
          status: { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] },
        },
        select: {
          id: true,
          status: true,
          totalCents: true,
        },
      },
    },
  });
  return NextResponse.json({ tables });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim().toUpperCase();
    const nameTranslations = sanitizeTextTranslations(body.nameTranslations);
    const name = pickPrimaryText(body.name, nameTranslations);
    const seats = Math.max(1, Number(body.seats) || 4);

    if (!code || !name) {
      return NextResponse.json(
        { error: "Table code and name are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.restaurantTable.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { error: `Table code "${code}" already exists` },
        { status: 409 }
      );
    }

    const table = await prisma.restaurantTable.create({
      data: {
        code,
        name,
        ...(Object.keys(nameTranslations).length > 0
          ? { nameTranslations }
          : {}),
        seats,
        isActive: true,
        qrToken: generateOpaqueToken(),
        activeSessionId: generateOpaqueToken(),
      },
    });
    return NextResponse.json({ table }, { status: 201 });
  } catch (error) {
    console.error("Create table error:", error);
    return NextResponse.json(
      { error: "Failed to create table" },
      { status: 500 }
    );
  }
}
