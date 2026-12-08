export const TAX_RATE = 0.08;
export const DEFAULT_DELIVERY_FEE_CENTS = 0;

export function isOnlineQrValid(qr: {
  isActive: boolean;
  expiresAt: Date | null;
  maxUses: number | null;
  usedCount: number;
}): { valid: boolean; reason?: "INACTIVE" | "EXPIRED" | "USED_UP" } {
  if (!qr.isActive) return { valid: false, reason: "INACTIVE" };
  if (qr.expiresAt && qr.expiresAt.getTime() <= Date.now()) {
    return { valid: false, reason: "EXPIRED" };
  }
  if (qr.maxUses !== null && qr.usedCount >= qr.maxUses) {
    return { valid: false, reason: "USED_UP" };
  }
  return { valid: true };
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function calculateTotals(
  subtotalCents: number,
  deliveryFeeCents = 0
): {
  subtotalCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
} {
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return {
    subtotalCents,
    deliveryFeeCents,
    taxCents,
    totalCents: subtotalCents + taxCents + deliveryFeeCents,
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const timePart = `${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timePart}-${rand}`;
}

export function generateReceiptNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RCP-${datePart}-${rand}`;
}

export function generateTrackingToken(): string {
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase();
  return `TRK-${ts}-${rand}`;
}

export const ORDER_TYPES = ["DINE_IN", "PICKUP", "DELIVERY"] as const;
export type OrderType = (typeof ORDER_TYPES)[number];

export function getOrderTypeLabel(orderType: string): string {
  switch (orderType) {
    case "PICKUP":
      return "Pickup";
    case "DELIVERY":
      return "Delivery";
    default:
      return "Dine-In";
  }
}

export function getOrderStatusLabel(status: string, orderType = "DINE_IN"): string {
  if (status === "SERVED") {
    if (orderType === "PICKUP") return "Ready for Pickup";
    if (orderType === "DELIVERY") return "Out for Delivery";
    return "Served";
  }
  const labels: Record<string, string> = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    PREPARING: "Preparing",
    PAID: "Paid",
    CANCELLED: "Cancelled",
  };
  return labels[status] ?? status;
}

export const ORDER_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "SERVED",
  "PAID",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "SERVED", "CANCELLED"],
  PREPARING: ["SERVED", "CANCELLED"],
  SERVED: ["PAID"],
  PAID: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(from: string, to: string): boolean {
  const allowed = VALID_STATUS_TRANSITIONS[from] ?? [];
  return allowed.includes(to);
}
