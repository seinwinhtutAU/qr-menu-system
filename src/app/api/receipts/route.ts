import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { calculateTotals, generateReceiptNumber } from "@/lib/format";
import { generateOpaqueToken } from "@/lib/tokens";

const VALID_PAYMENT_METHODS = ["CASH", "CARD", "QR_PAY"];

export async function GET() {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const receipts = await prisma.receipt.findMany({
    orderBy: { issuedAt: "desc" },
    include: {
      table: true,
      issuedBy: { select: { id: true, name: true, username: true } },
      orders: {
        include: {
          items: true,
        },
      },
    },
  });

  return NextResponse.json({ receipts });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const tableId = body.tableId ? String(body.tableId).trim() : "";
    const paymentMethod = String(body.paymentMethod ?? "CASH").trim().toUpperCase();
    const orderIds = Array.isArray(body.orderIds)
      ? body.orderIds.map((id: unknown) => String(id)).filter(Boolean)
      : undefined;

    if (!tableId && (!orderIds || orderIds.length === 0)) {
      return NextResponse.json(
        { error: "tableId or orderIds is required" },
        { status: 400 }
      );
    }

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 }
      );
    }

    const receipt = await prisma.$transaction(async (tx) => {
      const targetOrders = await tx.order.findMany({
        where: {
          ...(tableId ? { tableId } : {}),
          receiptId: null,
          status: { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] },
          ...(orderIds && orderIds.length > 0 ? { id: { in: orderIds } } : {}),
        },
      });

      if (targetOrders.length === 0) {
        throw new Error("NO_UNPAID_ORDERS");
      }

      const subtotalCents = targetOrders.reduce(
        (sum, order) => sum + order.subtotalCents,
        0
      );
      const deliveryFeeCents = targetOrders.reduce(
        (sum, order) => sum + order.deliveryFeeCents,
        0
      );
      const totals = calculateTotals(subtotalCents, deliveryFeeCents);
      const primaryOrder = targetOrders[0];

      const createdReceipt = await tx.receipt.create({
        data: {
          receiptNumber: generateReceiptNumber(),
          orderType: primaryOrder.orderType,
          tableId: tableId || primaryOrder.tableId || null,
          customerName: primaryOrder.customerName,
          customerPhone: primaryOrder.customerPhone,
          qrSource: primaryOrder.qrSource,
          issuedById: auth.session.userId,
          paymentMethod,
          subtotalCents: totals.subtotalCents,
          taxCents: totals.taxCents,
          totalCents: totals.totalCents,
        },
      });

      await tx.order.updateMany({
        where: { id: { in: targetOrders.map((o) => o.id) } },
        data: {
          status: "PAID",
          receiptId: createdReceipt.id,
          acceptedById: auth.session.userId,
        },
      });

      // Rotate table seating session on checkout so next party sees a clean slate
      const resolvedTableId = tableId || primaryOrder.tableId;
      if (resolvedTableId) {
        await tx.restaurantTable.update({
          where: { id: resolvedTableId },
          data: { activeSessionId: generateOpaqueToken() },
        });
      }

      return tx.receipt.findUnique({
        where: { id: createdReceipt.id },
        include: {
          table: true,
          issuedBy: { select: { id: true, name: true, username: true } },
          orders: {
            include: { items: true },
          },
        },
      });
    });

    return NextResponse.json({ receipt }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "NO_UNPAID_ORDERS") {
      return NextResponse.json(
        { error: "No unpaid active orders found for checkout" },
        { status: 400 }
      );
    }
    console.error("Create receipt error:", error);
    return NextResponse.json(
      { error: "Failed to issue receipt" },
      { status: 500 }
    );
  }
}
