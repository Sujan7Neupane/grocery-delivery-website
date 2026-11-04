"use client";

import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import Button from "../ui/Button";
import {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
} from "../../../../redux/slices/cartSlice";

type CartProduct = {
  _id: string;
  name: string;
  category: { name: string };
  price: number;
  unit: string;
  image: string;
};

export default function AddToCartButton({ product }: { product: CartProduct }) {
  const dispatch = useDispatch<AppDispatch>();

  const cartItem = useSelector((state: RootState) =>
    state.cart.cartData.find((item) => item._id === product._id),
  );

  if (!cartItem) {
    return (
      <Button
        type="button"
        onClick={() => dispatch(addToCart({ ...product, quantity: 1 }))}
        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-orange-500 px-4 py-2 text-sm font-medium text-orange-500 transition-colors hover:bg-orange-500 hover:text-white lg:w-auto lg:self-end"
      >
        <ShoppingCart size={16} />
        Add to cart
      </Button>
    );
  }

  return (
    <div className="mt-3 flex items-center justify-between rounded-full border border-orange-500 px-2 py-1 lg:w-auto lg:self-end">
      <Button
        type="button"
        aria-label={`Decrease quantity of ${product.name}`}
        onClick={() => dispatch(decreaseQuantity(product._id))}
        className="cursor-pointer rounded-full p-2 text-orange-500 hover:bg-orange-50"
      >
        <Minus size={16} />
      </Button>

      <span className="min-w-8 text-center text-sm font-semibold">
        {cartItem.quantity}
      </span>

      <Button
        type="button"
        aria-label={`Increase quantity of ${product.name}`}
        onClick={() => dispatch(increaseQuantity(product._id))}
        className="cursor-pointer rounded-full p-2 text-orange-500 hover:bg-orange-50"
      >
        <Plus size={16} />
      </Button>
    </div>
  );
}
