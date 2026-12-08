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
    const updated = await prisma.onlineQrCode.update({
      where: { id },
      data: {
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(typeof body.label === "string" && body.label.trim()
          ? { label: body.label.trim() }
          : {}),
        ...(typeof body.note === "string" ? { note: body.note.trim() } : {}),
      },
    });
    return NextResponse.json({ qrCode: updated });
  } catch (error) {
    console.error("Update online QR error:", error);
    return NextResponse.json(
      { error: "Failed to update online QR code" },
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
    await prisma.onlineQrCode.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete online QR error:", error);
    return NextResponse.json(
      { error: "Failed to delete online QR code" },
      { status: 500 }
    );
  }
}
