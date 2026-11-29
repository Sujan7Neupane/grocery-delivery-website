import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { updateCart } from "../../lib/cartUtils";

export interface ShippingAddress {
  fullname: string;
  mobileNum: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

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
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  itemPrice: number;
  shippingCharge: number;
  taxPrice: number;
  totalPrice: number;
  totalItems: number;
}

const initialState: ICartSlice = {
  cartData: [],
  shippingAddress: {
    fullname: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    mobileNum: "",
  },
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
    setShippingAddress: (
      state,
      action: PayloadAction<Partial<ShippingAddress>>,
    ) => {
      state.shippingAddress = { ...state.shippingAddress, ...action.payload };
    },
    setPaymentMethod: (state, action: PayloadAction<"esewa" | "cod">) => {
      state.paymentMethod = action.payload;
    },
    clearCart: (state) => {
      state.cartData = [];
      state.itemPrice = 0;
      state.shippingCharge = 0;
      state.totalPrice = 0;
    },
    setCartData: (state, action: PayloadAction<CartItem[]>) => {
      state.cartData = action.payload;
      updateCart(state);
    },
  },
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  setShippingAddress,
  setPaymentMethod,
  clearCart,
  setCartData,
} = cartSlice.actions;
export default cartSlice.reducer;
