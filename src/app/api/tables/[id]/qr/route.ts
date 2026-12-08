import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const format = req.nextUrl.searchParams.get("format") || "svg";
  const origin = req.nextUrl.searchParams.get("origin") || req.nextUrl.origin;

  const table = await prisma.restaurantTable.findFirst({
    where: { OR: [{ id }, { code: id.toUpperCase() }] },
  });

  if (!table) {
    return NextResponse.json({ error: "Table not found" }, { status: 404 });
  }

  const targetUrl = `${origin}/menu/${encodeURIComponent(table.code)}`;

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

  const svg = await QRCode.toString(targetUrl, {
    type: "svg",
    margin: 2,
    color: {
      dark: "#163A2B",
      light: "#FFFFFF",
    },
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
