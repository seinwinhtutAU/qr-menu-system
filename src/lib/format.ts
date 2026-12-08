export const TAX_RATE = 0.08;

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function calculateTotals(subtotalCents: number): {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
} {
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return {
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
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
