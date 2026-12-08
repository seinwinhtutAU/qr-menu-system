import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { calculateTotals, generateOrderNumber } from "@/lib/format";

export async function GET(req: NextRequest) {
  const tableCode = req.nextUrl.searchParams.get("tableCode")?.trim().toUpperCase();
  const status = req.nextUrl.searchParams.get("status")?.trim().toUpperCase();
  const tableId = req.nextUrl.searchParams.get("tableId")?.trim();

  // Customer view: query orders for a specific tableCode without login
  if (tableCode) {
    const table = await prisma.restaurantTable.findUnique({
      where: { code: tableCode },
    });
    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }
    const orders = await prisma.order.findMany({
      where: {
        tableId: table.id,
        // Show recent orders (not paid/cancelled, or paid within last 2 hours)
        OR: [
          { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] } },
          {
            status: "PAID",
            updatedAt: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        table: true,
        receipt: true,
      },
    });
    return NextResponse.json({ orders, table });
  }

  // Staff / Owner view: requires authentication
  const auth = await requireRole(["STAFF", "OWNER"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where: {
    status?: string | { in: string[] };
    tableId?: string;
  } = {};

  if (status && status !== "ALL") {
    if (status === "ACTIVE") {
      where.status = { in: ["PENDING", "ACCEPTED", "PREPARING", "SERVED"] };
    } else {
      where.status = status;
    }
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
      receipt: { select: { id: true, receiptNumber: true, paymentMethod: true, issuedAt: true } },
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
    const tableCode = String(body.tableCode ?? "").trim().toUpperCase();
    const notes = String(body.notes ?? "").trim();
    const rawItems = Array.isArray(body.items) ? (body.items as OrderInputItem[]) : [];

    if (!tableCode) {
      return NextResponse.json(
        { error: "Table code is required" },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    const table = await prisma.restaurantTable.findUnique({
      where: { code: tableCode },
    });
    if (!table || !table.isActive) {
      return NextResponse.json(
        { error: "This table is unavailable or inactive" },
        { status: 404 }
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
        unitPriceCents: dbItem.priceCents,
        quantity: qty,
        notes: String(input.notes ?? "").trim(),
      });
    }

    const totals = calculateTotals(subtotalCents);

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        tableId: table.id,
        status: "PENDING",
        notes,
        subtotalCents: totals.subtotalCents,
        taxCents: totals.taxCents,
        totalCents: totals.totalCents,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
        table: true,
      },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
