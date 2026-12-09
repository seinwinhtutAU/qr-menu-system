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
    const data: Prisma.OnlineQrCodeUpdateInput = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (body.labelTranslations !== undefined || typeof body.label === "string") {
      const lt =
        body.labelTranslations !== undefined
          ? sanitizeTextTranslations(body.labelTranslations)
          : undefined;
      const resolvedLabel = pickPrimaryText(body.label, lt ?? {});
      if (resolvedLabel) data.label = resolvedLabel;
      if (lt !== undefined) {
        data.labelTranslations =
          Object.keys(lt).length > 0 ? lt : Prisma.JsonNull;
      }
    }
    if (body.noteTranslations !== undefined || typeof body.note === "string") {
      const nt =
        body.noteTranslations !== undefined
          ? sanitizeTextTranslations(body.noteTranslations)
          : undefined;
      data.note = pickPrimaryText(body.note, nt ?? {});
      if (nt !== undefined) {
        data.noteTranslations =
          Object.keys(nt).length > 0 ? nt : Prisma.JsonNull;
      }
    }

    const updated = await prisma.onlineQrCode.update({
      where: { id },
      data,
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
