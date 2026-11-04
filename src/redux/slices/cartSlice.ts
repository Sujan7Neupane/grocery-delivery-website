import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { updateCart } from "../../lib/cartUtils";

export interface CartItem {
  _id: string;
  name: string;
  category: { name: string };
  price: number;
  unit: string;
  image: string;
  quantity: number;
}

export interface ICartSlice {
  cartData: CartItem[];
  shippingAddress: {};
  paymentMethod: string;
  itemPrice: number;
  shippingCharge: number;
  taxPrice: number;
  totalPrice: number;
  totalItems: number;
}

const initialState: ICartSlice = {
  cartData: [],
  shippingAddress: {},
  paymentMethod: "cod",
  itemPrice: 0,
  shippingCharge: 0,
  taxPrice: 0,
  totalPrice: 0,
  totalItems: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      state.cartData.push(action.payload);
      updateCart(state);
    },

    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartData.find((item) => item._id === action.payload);

      if (!item) return;

      if (item) {
        item.quantity += 1;
      }
      updateCart(state);
    },

    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartData.find((item) => item._id === action.payload);

      if (!item) return;

      if (item.quantity > 1) {
        item.quantity -= 1;
      } else {
        state.cartData = state.cartData.filter(
          (item) => item._id !== action.payload,
        );
      }
      updateCart(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cartData = state.cartData.filter(
        (item) => item._id !== action.payload,
      );
    },
  },
});

export const { addToCart, increaseQuantity, decreaseQuantity, removeFromCart } =
  cartSlice.actions;
export default cartSlice.reducer;
