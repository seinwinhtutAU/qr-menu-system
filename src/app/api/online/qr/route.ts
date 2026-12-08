import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get("format") || "svg";
  const origin = req.nextUrl.searchParams.get("origin") || req.nextUrl.origin;
  const targetUrl = `${origin}/order`;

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
        "Content-Disposition": 'attachment; filename="online-ordering-qr.png"',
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
