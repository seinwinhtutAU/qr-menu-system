import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { generateLabeledQrSvg } from "@/lib/qr";
import { generateOpaqueToken } from "@/lib/tokens";

export async function GET(req: NextRequest) {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const format = req.nextUrl.searchParams.get("format") || "svg";
  const origin = req.nextUrl.searchParams.get("origin") || req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();

  if (!code) {
    return NextResponse.json(
      { error: "QR code identifier is required" },
      { status: 400 }
    );
  }

  let qrRecord = await prisma.onlineQrCode.findUnique({
    where: { code },
  });

  if (!qrRecord) {
    return NextResponse.json({ error: "Online QR not found" }, { status: 404 });
  }

  if (!qrRecord.token) {
    qrRecord = await prisma.onlineQrCode.update({
      where: { id: qrRecord.id },
      data: { token: generateOpaqueToken() },
    });
  }

  const targetUrl = `${origin}/o/${encodeURIComponent(qrRecord.token!)}`;

  if (format === "png") {
    const buffer = await QRCode.toBuffer(targetUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: "#163A2B",
        light: "#FFFFFF",
      },
    });
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="online-${qrRecord.code.toLowerCase()}-qr.png"`,
      },
    });
  }

  const subtitle =
    qrRecord.note ||
    (qrRecord.maxUses === 1
      ? "Single-Use Online Order"
      : "Limited-Time Online Order");

  const svg = await generateLabeledQrSvg({
    url: targetUrl,
    title: qrRecord.label,
    subtitle,
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
