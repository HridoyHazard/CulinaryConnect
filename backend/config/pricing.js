export const TABLE_BOOKING_FEE = 49.99;
export const TAX_RATE = 0.1;

export const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const calculateReservationTotal = (menuItems = []) => {
  const menuSubtotal = roundCurrency(
    menuItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    )
  );
  const taxAmount = roundCurrency((TABLE_BOOKING_FEE + menuSubtotal) * TAX_RATE);
  const totalAmount = roundCurrency(
    TABLE_BOOKING_FEE + menuSubtotal + taxAmount
  );

  return {
    tableFee: TABLE_BOOKING_FEE,
    menuSubtotal,
    taxAmount,
    totalAmount,
  };
};
