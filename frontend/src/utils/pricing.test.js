import {
  TABLE_BOOKING_FEE,
  calculateReservationPricing,
  roundCurrency,
} from "./pricing";

describe("reservation pricing", () => {
  test("returns the table fee and tax when no food is added", () => {
    expect(calculateReservationPricing([])).toEqual({
      tableFee: TABLE_BOOKING_FEE,
      menuSubtotal: 0,
      taxAmount: 5,
      totalAmount: 54.99,
    });
  });

  test("calculates food subtotal, tax, and total using cents-safe rounding", () => {
    const pricing = calculateReservationPricing([
      { price: 12.99, quantity: 1 },
      { price: 3.99, quantity: 2 },
    ]);

    expect(pricing).toEqual({
      tableFee: 49.99,
      menuSubtotal: 20.97,
      taxAmount: 7.1,
      totalAmount: 78.06,
    });
  });

  test("ignores invalid cart entries and rounds half cents consistently", () => {
    expect(
      calculateReservationPricing([
        { price: "not-a-number", quantity: 2 },
        { price: 10, quantity: 0 },
        { price: 1.005, quantity: 1 },
      ]).menuSubtotal
    ).toBe(1.01);
    expect(roundCurrency(1.005)).toBe(1.01);
  });
});
