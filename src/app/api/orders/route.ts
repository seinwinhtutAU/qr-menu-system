import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import {
  calculateTotals,
  DEFAULT_DELIVERY_FEE_CENTS,
  generateOrderNumber,
  generateTrackingToken,
  isOnlineQrValid,
  ORDER_TYPES,
} from "@/lib/format";
import { buildOrderItemTranslationsSnapshot } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  const tableToken = req.nextUrl.searchParams.get("tableToken")?.trim();
  const tokensParam = req.nextUrl.searchParams.get("tokens")?.trim();
  const status = req.nextUrl.searchParams.get("status")?.trim().toUpperCase();
  const orderType = req.nextUrl.searchParams.get("orderType")?.trim().toUpperCase();
  const tableId = req.nextUrl.searchParams.get("tableId")?.trim();

  // Customer view (Dine-In, Option B): only active orders for the table's current seating session
  if (tableToken) {
    const table = await prisma.restaurantTable.findUnique({
      where: { qrToken: tableToken },
      select: { id: true, isActive: true, activeSessionId: true },
    });
    if (!table || !table.isActive) {
      return NextResponse.json({ error: "Table unavailable" }, { status: 404 });
    }
    const orders = await prisma.order.findMany({
      where: {
        tableId: table.id,
        tableSessionId: table.activeSessionId,
        status: { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        orderType: true,
        status: true,
        notes: true,
        subtotalCents: true,
        taxCents: true,
        totalCents: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            nameSnapshot: true,
            nameTranslationsSnapshot: true,
            unitPriceCents: true,
            quantity: true,
            notes: true,
          },
        },
      },
    });
    return NextResponse.json({ orders });
  }

  // Customer view (Online): only orders matching caller's own tracking tokens, sanitized
  if (tokensParam) {
    const tokens = tokensParam
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 15);

    if (tokens.length === 0) {
      return NextResponse.json({ orders: [] });
    }

    const orders = await prisma.order.findMany({
      where: {
        trackingToken: { in: tokens },
        status: { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED", "PAID"] },
        createdAt: { gte: new Date(Date.now() - 12 * 60 * 60 * 1000) },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        orderType: true,
        pickupTime: true,
        deliveryFeeCents: true,
        status: true,
        notes: true,
        subtotalCents: true,
        taxCents: true,
        totalCents: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            nameSnapshot: true,
            nameTranslationsSnapshot: true,
            unitPriceCents: true,
            quantity: true,
            notes: true,
          },
        },
      },
    });
    return NextResponse.json({ orders });
  }

  // Staff / Owner view: requires authentication
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where: {
    status?: string | { in: string[] };
    orderType?: string;
    tableId?: string;
  } = {};

  if (status && status !== "ALL") {
    if (status === "ACTIVE") {
      where.status = { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] };
    } else {
      where.status = status;
    }
  }
  if (orderType && orderType !== "ALL") {
    where.orderType = orderType;
  }
  if (tableId) {
    where.tableId = tableId;
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      table: true,
      items: true,
      acceptedBy: { select: { id: true, name: true, username: true } },
      receipt: {
        select: { id: true, receiptNumber: true, paymentMethod: true, issuedAt: true },
      },
    },
  });

  return NextResponse.json({ orders });
}

interface OrderInputItem {
  menuItemId: string;
  quantity: number;
  notes?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tableToken = String(body.tableToken ?? "").trim();
    const onlineQrToken = String(body.onlineQrToken ?? "").trim();
    const rawOrderType = String(body.orderType ?? (tableToken ? "DINE_IN" : "PICKUP"))
      .trim()
      .toUpperCase();
    const orderType = (ORDER_TYPES as readonly string[]).includes(rawOrderType)
      ? rawOrderType
      : "";
    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const deliveryAddress = String(body.deliveryAddress ?? "").trim();
    const pickupTime = String(body.pickupTime ?? "").trim();
    const notes = String(body.notes ?? "").trim();
    const rawItems = Array.isArray(body.items) ? (body.items as OrderInputItem[]) : [];

    if (!orderType) {
      return NextResponse.json({ error: "Invalid order type" }, { status: 400 });
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    const menuItemIds = [...new Set(rawItems.map((i) => String(i.menuItemId)))];
    const dbItems = await prisma.menuItem.findMany({
      where: { id: { in: menuItemIds } },
    });
    const itemMap = new Map(dbItems.map((i) => [i.id, i]));

    let subtotalCents = 0;
    const orderItemsData: {
      menuItemId: string;
      nameSnapshot: string;
      nameTranslationsSnapshot: Prisma.InputJsonValue;
      unitPriceCents: number;
      quantity: number;
      notes: string;
    }[] = [];

    for (const input of rawItems) {
      const qty = Math.floor(Number(input.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
        return NextResponse.json(
          { error: "Item quantity must be between 1 and 50" },
          { status: 400 }
        );
      }

      const dbItem = itemMap.get(String(input.menuItemId));
      if (!dbItem) {
        return NextResponse.json(
          { error: "One or more selected menu items no longer exist" },
          { status: 400 }
        );
      }
      if (!dbItem.isAvailable) {
        return NextResponse.json(
          { error: `"${dbItem.name}" is currently sold out` },
          { status: 400 }
        );
      }

      subtotalCents += dbItem.priceCents * qty;
      orderItemsData.push({
        menuItemId: dbItem.id,
        nameSnapshot: dbItem.name,
        nameTranslationsSnapshot: buildOrderItemTranslationsSnapshot(
          dbItem.name,
          dbItem.translations
        ) as Prisma.InputJsonValue,
        unitPriceCents: dbItem.priceCents,
        quantity: qty,
        notes: String(input.notes ?? "").trim(),
      });
    }

    if (orderType === "DINE_IN") {
      if (!tableToken) {
        return NextResponse.json(
          { error: "Valid table QR is required for dine-in orders" },
          { status: 400 }
        );
      }
      const table = await prisma.restaurantTable.findUnique({
        where: { qrToken: tableToken },
      });
      if (!table || !table.isActive) {
        return NextResponse.json(
          { error: "This table is unavailable or inactive" },
          { status: 404 }
        );
      }

      const totals = calculateTotals(subtotalCents, 0);
      const order = await prisma.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          orderType: "DINE_IN",
          tableId: table.id,
          tableSessionId: table.activeSessionId,
          status: "PENDING",
          notes,
          subtotalCents: totals.subtotalCents,
          taxCents: totals.taxCents,
          totalCents: totals.totalCents,
          items: { create: orderItemsData },
        },
        select: {
          id: true,
          orderNumber: true,
          orderType: true,
          status: true,
          notes: true,
          subtotalCents: true,
          taxCents: true,
          totalCents: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              nameSnapshot: true,
              nameTranslationsSnapshot: true,
              unitPriceCents: true,
              quantity: true,
              notes: true,
            },
          },
        },
      });
      return NextResponse.json({ order }, { status: 201 });
    }

    // Online order (PICKUP / DELIVERY): requires valid temporary Online QR token
    if (!onlineQrToken) {
      return NextResponse.json(
        { error: "A valid online ordering QR code is required" },
        { status: 400 }
      );
    }
    if (!customerName) {
      return NextResponse.json(
        { error: "Your name is required for online orders" },
        { status: 400 }
      );
    }
    if (!customerPhone || customerPhone.replace(/\D/g, "").length < 6) {
      return NextResponse.json(
        { error: "A valid phone number is required" },
        { status: 400 }
      );
    }
    if (orderType === "DELIVERY" && !deliveryAddress) {
      return NextResponse.json(
        { error: "Delivery address is required for delivery orders" },
        { status: 400 }
      );
    }

    const deliveryFeeCents =
      orderType === "DELIVERY" ? DEFAULT_DELIVERY_FEE_CENTS : 0;
    const totals = calculateTotals(subtotalCents, deliveryFeeCents);
    const trackingToken = generateTrackingToken();

    const result = await prisma.$transaction(async (tx) => {
      const qrRecord = await tx.onlineQrCode.findUnique({
        where: { token: onlineQrToken },
      });

      if (!qrRecord) {
        throw new Error("QR_NOT_FOUND");
      }

      const validity = isOnlineQrValid(qrRecord);
      if (!validity.valid) {
        throw new Error(`QR_${validity.reason}`);
      }

      // Atomic increment respecting maxUses
      const updated = await tx.onlineQrCode.updateMany({
        where: {
          id: qrRecord.id,
          isActive: true,
          ...(qrRecord.maxUses !== null
            ? { usedCount: { lt: qrRecord.maxUses } }
            : {}),
        },
        data: { usedCount: { increment: 1 } },
      });

      if (updated.count === 0) {
        throw new Error("QR_USED_UP");
      }

      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          orderType,
          onlineQrId: qrRecord.id,
          customerName,
          customerPhone,
          deliveryAddress: orderType === "DELIVERY" ? deliveryAddress : "",
          pickupTime: orderType === "PICKUP" ? pickupTime || "ASAP" : "",
          deliveryFeeCents: totals.deliveryFeeCents,
          qrSource: `${qrRecord.label} (${qrRecord.code})`,
          trackingToken,
          status: "PENDING",
          notes,
          subtotalCents: totals.subtotalCents,
          taxCents: totals.taxCents,
          totalCents: totals.totalCents,
          items: { create: orderItemsData },
        },
        select: {
          id: true,
          orderNumber: true,
          orderType: true,
          pickupTime: true,
          deliveryFeeCents: true,
          trackingToken: true,
          status: true,
          notes: true,
          subtotalCents: true,
          taxCents: true,
          totalCents: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              nameSnapshot: true,
              nameTranslationsSnapshot: true,
              unitPriceCents: true,
              quantity: true,
              notes: true,
            },
          },
        },
      });

      return created;
    });

    return NextResponse.json({ order: result }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "QR_NOT_FOUND" || error.message === "QR_INACTIVE") {
        return NextResponse.json(
          { error: "This online ordering QR code is no longer active." },
          { status: 403 }
        );
      }
      if (error.message === "QR_EXPIRED") {
        return NextResponse.json(
          { error: "This online ordering QR code has expired." },
          { status: 403 }
        );
      }
      if (error.message === "QR_USED_UP") {
        return NextResponse.json(
          { error: "This online ordering QR code has reached its usage limit." },
          { status: 403 }
        );
      }
    }
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
