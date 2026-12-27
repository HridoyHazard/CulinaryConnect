import { roundCurrency } from "./pricing";

export const calculateItemsPrice = (cartItems = []) =>
  roundCurrency(
    cartItems.reduce((sum, item) => {
      const price = Number(item.price);
      const quantity = Number(item.quantity) || 0;
      if (!Number.isFinite(price) || quantity <= 0) return sum;
      return sum + price * quantity;
    }, 0)
  );

export const updateCart = (state) => {
  state.itemsPrice = calculateItemsPrice(state.cartItems).toFixed(2);
  state.totalPrice = state.itemsPrice;

  try {
    localStorage.setItem("cart", JSON.stringify(state));
  } catch {
    // Storage can be unavailable in private browsing; the cart still works in memory.
  }

  return state;
};
