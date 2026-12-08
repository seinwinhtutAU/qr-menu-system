import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { generateOpaqueToken } from "@/lib/tokens";

export async function GET() {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const qrCodes = await prisma.onlineQrCode.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ qrCodes });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const label = String(body.label ?? "").trim();
    const rawCode = String(body.code ?? "").trim().toUpperCase();
    const note = String(body.note ?? "").trim();
    const expiresInMinutes = Math.max(
      5,
      Math.min(60 * 24 * 30, Number(body.expiresInMinutes) || 120)
    );
    const rawMaxUses =
      body.maxUses === null || body.maxUses === "" || body.maxUses === undefined
        ? null
        : Math.max(1, Math.floor(Number(body.maxUses)));

    if (!label) {
      return NextResponse.json(
        { error: "Label is required (e.g., Takeout Counter, VIP Order)" },
        { status: 400 }
      );
    }

    const baseCode = (rawCode || label.toUpperCase().replace(/[^A-Z0-9]+/g, "-"))
      .replace(/^-+|-+$/g, "")
      .slice(0, 18);

    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = rawCode ? baseCode : `${baseCode || "QR"}-${suffix}`;

    if (!code) {
      return NextResponse.json(
        { error: "Code must contain letters or numbers" },
        { status: 400 }
      );
    }

    const existing = await prisma.onlineQrCode.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { error: `Online QR code "${code}" already exists` },
        { status: 409 }
      );
    }

    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

    const qrCode = await prisma.onlineQrCode.create({
      data: {
        code,
        token: generateOpaqueToken(),
        label,
        note,
        isActive: true,
        expiresAt,
        maxUses: rawMaxUses,
        usedCount: 0,
      },
    });

    return NextResponse.json({ qrCode }, { status: 201 });
  } catch (error) {
    console.error("Create online QR error:", error);
    return NextResponse.json(
      { error: "Failed to create online QR code" },
      { status: 500 }
    );
  }
}
