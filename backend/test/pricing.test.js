import test from "node:test";
import assert from "node:assert/strict";
import {
  TABLE_BOOKING_FEE,
  calculateReservationTotal,
  roundCurrency,
} from "../config/pricing.js";

test("table-only reservations include the booking fee and tax", () => {
  assert.deepEqual(calculateReservationTotal([]), {
    tableFee: TABLE_BOOKING_FEE,
    menuSubtotal: 0,
    taxAmount: 5,
    totalAmount: 54.99,
  });
});

test("reservation totals are calculated from authoritative item prices", () => {
  const result = calculateReservationTotal([
    { price: 12.99, quantity: 1 },
    { price: 3.99, quantity: 2 },
  ]);

  assert.deepEqual(result, {
    tableFee: 49.99,
    menuSubtotal: 20.97,
    taxAmount: 7.1,
    totalAmount: 78.06,
  });
});

test("currency rounding avoids floating point drift", () => {
  assert.equal(roundCurrency(1.005), 1.01);
  assert.equal(roundCurrency(0.1 + 0.2), 0.3);
});
