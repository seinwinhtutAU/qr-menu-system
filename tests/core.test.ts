import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatCents,
  calculateTotals,
  canTransitionOrderStatus,
  generateOrderNumber,
  generateReceiptNumber,
} from "../src/lib/format";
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
