import { configureStore } from "@reduxjs/toolkit";
import userReducerSlice from "./slices/userSlice";
import cartReducerSlice from "./slices/cartSlice";

export const store = configureStore({
  reducer: {
    user: userReducerSlice,
    cart: cartReducerSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
