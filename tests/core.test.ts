import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatCents,
  calculateTotals,
  canTransitionOrderStatus,
  generateOrderNumber,
  generateReceiptNumber,
  generateTrackingToken,
  getOrderTypeLabel,
  getOrderStatusLabel,
  isOnlineQrValid,
} from "../src/lib/format";
import { generateOpaqueToken } from "../src/lib/tokens";
import { signSessionToken, verifySessionToken } from "../src/lib/auth";

describe("QR Menu Core Helpers", () => {
  it("formats cents into USD string accurately", () => {
    assert.equal(formatCents(0), "$0.00");
    assert.equal(formatCents(950), "$9.50");
    assert.equal(formatCents(1950), "$19.50");
    assert.equal(formatCents(10005), "$100.05");
  });

  it("calculates 8% tax and total in integer cents", () => {
    const res = calculateTotals(1000);
    assert.equal(res.subtotalCents, 1000);
    assert.equal(res.taxCents, 80);
    assert.equal(res.totalCents, 1080);
  });

  it("enforces valid order status transitions", () => {
    assert.equal(canTransitionOrderStatus("PENDING", "ACCEPTED"), true);
    assert.equal(canTransitionOrderStatus("PENDING", "CANCELLED"), true);
    assert.equal(canTransitionOrderStatus("PENDING", "PAID"), false);
    assert.equal(canTransitionOrderStatus("ACCEPTED", "PREPARING"), true);
    assert.equal(canTransitionOrderStatus("PREPARING", "SERVED"), true);
    assert.equal(canTransitionOrderStatus("SERVED", "PAID"), true);
    assert.equal(canTransitionOrderStatus("PAID", "PENDING"), false);
    assert.equal(canTransitionOrderStatus("CANCELLED", "ACCEPTED"), false);
  });

  it("generates distinct order and receipt numbers", () => {
    const o1 = generateOrderNumber();
    const o2 = generateOrderNumber();
    assert.match(o1, /^ORD-\d{4}-[A-Z0-9]+$/);
    assert.notEqual(o1, o2);

    const r1 = generateReceiptNumber();
    assert.match(r1, /^RCP-\d{8}-[A-Z0-9]+$/);

    const t1 = generateTrackingToken();
    const t2 = generateTrackingToken();
    assert.match(t1, /^TRK-[A-Z0-9]+-[A-Z0-9]+$/);
    assert.notEqual(t1, t2);
  });

  it("calculates totals with optional delivery fee and formats channel labels", () => {
    const withFee = calculateTotals(2000, 399);
    assert.equal(withFee.subtotalCents, 2000);
    assert.equal(withFee.taxCents, 160);
    assert.equal(withFee.deliveryFeeCents, 399);
    assert.equal(withFee.totalCents, 2559);

    assert.equal(getOrderTypeLabel("DINE_IN"), "Dine-In");
    assert.equal(getOrderTypeLabel("PICKUP"), "Pickup");
    assert.equal(getOrderTypeLabel("DELIVERY"), "Delivery");

    assert.equal(getOrderStatusLabel("SERVED", "DINE_IN"), "Served");
    assert.equal(getOrderStatusLabel("SERVED", "PICKUP"), "Ready for Pickup");
    assert.equal(getOrderStatusLabel("SERVED", "DELIVERY"), "Out for Delivery");
  });

  it("generates opaque tokens and validates expiring/limited online QR codes", () => {
    const tok1 = generateOpaqueToken();
    const tok2 = generateOpaqueToken();
    assert.ok(tok1.length >= 16);
    assert.notEqual(tok1, tok2);

    const future = new Date(Date.now() + 60_000);
    const past = new Date(Date.now() - 60_000);

    assert.deepEqual(
      isOnlineQrValid({ isActive: true, expiresAt: future, maxUses: 1, usedCount: 0 }),
      { valid: true }
    );
    assert.deepEqual(
      isOnlineQrValid({ isActive: false, expiresAt: future, maxUses: 1, usedCount: 0 }),
      { valid: false, reason: "INACTIVE" }
    );
    assert.deepEqual(
      isOnlineQrValid({ isActive: true, expiresAt: past, maxUses: 1, usedCount: 0 }),
      { valid: false, reason: "EXPIRED" }
    );
    assert.deepEqual(
      isOnlineQrValid({ isActive: true, expiresAt: future, maxUses: 1, usedCount: 1 }),
      { valid: false, reason: "USED_UP" }
    );
  });

  it("signs and verifies HMAC session tokens", () => {
    const token = signSessionToken({
      userId: "user-1",
      username: "owner",
      name: "Alex",
      role: "OWNER",
    });

    const verified = verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.userId, "user-1");
    assert.equal(verified.role, "OWNER");

    const tampered = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    assert.equal(verifySessionToken(tampered), null);
  });
});
