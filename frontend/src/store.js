import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./Slice/apiSlice";
import cartReducer from "./Slice/cartSlice";
import authReducer from "./Slice/authSlice";

const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
  devTools: process.env.NODE_ENV !== "production",
});

export default store;
