import { createSlice } from "@reduxjs/toolkit";
import { updateCart } from "../utils/cartUtils";

const MAX_QUANTITY = 20;

const cleanQuantity = (quantity) => {
  const number = Number(quantity);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(number)));
};

const cleanItem = (item) => {
  if (!item?._id) return null;
  const price = Number(item.price);
  if (!Number.isFinite(price) || price < 0) return null;

  return {
    _id: item._id,
    name: item.name || "Menu item",
    description: item.description || "",
    price,
    picture: item.picture || "",
    category: item.category || "",
    quantity: cleanQuantity(item.quantity),
  };
};

const getInitialCart = () => {
  const fallback = {
    cartItems: [],
    bookingInformation: {},
    selectedTable: null,
    paymentMethod: "",
    itemsPrice: "0.00",
    totalPrice: "0.00",
  };

  try {
    const stored = JSON.parse(localStorage.getItem("cart"));
    if (!stored || typeof stored !== "object") return fallback;

    const cartItems = Array.isArray(stored.cartItems)
      ? stored.cartItems.map(cleanItem).filter(Boolean)
      : [];

    return {
      ...fallback,
      cartItems,
      bookingInformation:
        stored.bookingInformation && typeof stored.bookingInformation === "object"
          ? stored.bookingInformation
          : {},
      selectedTable: stored.selectedTable || null,
      paymentMethod: stored.paymentMethod || "",
    };
  } catch {
    localStorage.removeItem("cart");
    return fallback;
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: getInitialCart(),
  reducers: {
    addToCart: (state, action) => {
      const incoming = cleanItem({ ...action.payload, quantity: 1 });
      if (!incoming) return state;

      const existing = state.cartItems.find(
        (item) => item._id === incoming._id
      );
      if (existing) {
        existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + 1);
      } else {
        state.cartItems.push(incoming);
      }

      return updateCart(state);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.cartItems.find((entry) => entry._id === id);
      if (item) item.quantity = cleanQuantity(quantity);
      return updateCart(state);
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item._id !== action.payload
      );
      return updateCart(state);
    },
    setSelectedTable: (state, action) => {
      state.selectedTable = action.payload;
      return updateCart(state);
    },
    saveBookingInformation: (state, action) => {
      state.bookingInformation = action.payload;
      return updateCart(state);
    },
    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
      return updateCart(state);
    },
    clearCartItems: (state) => {
      state.cartItems = [];
      state.bookingInformation = {};
      state.selectedTable = null;
      state.paymentMethod = "";
      return updateCart(state);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  savePaymentMethod,
  clearCartItems,
  updateQuantity,
  saveBookingInformation,
  setSelectedTable,
} = cartSlice.actions;

export default cartSlice.reducer;
