import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { generateLabeledQrSvg } from "@/lib/qr";
import { generateOpaqueToken } from "@/lib/tokens";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const format = req.nextUrl.searchParams.get("format") || "svg";
  const origin = req.nextUrl.searchParams.get("origin") || req.nextUrl.origin;

  let table = await prisma.restaurantTable.findFirst({
    where: { OR: [{ id }, { code: id.toUpperCase() }] },
  });

  if (!table) {
    return NextResponse.json({ error: "Table not found" }, { status: 404 });
  }

  if (!table.qrToken) {
    table = await prisma.restaurantTable.update({
      where: { id: table.id },
      data: { qrToken: generateOpaqueToken() },
    });
  }

  const targetUrl = `${origin}/t/${encodeURIComponent(table.qrToken!)}`;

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
        "Content-Disposition": `attachment; filename="table-${table.code}-qr.png"`,
      },
    });
  }

  const svg = await generateLabeledQrSvg({
    url: targetUrl,
    title: `${table.name} (${table.code})`,
    subtitle: "Scan to Order · Dine-In",
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
