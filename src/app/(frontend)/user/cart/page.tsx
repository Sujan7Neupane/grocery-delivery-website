"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../../redux/store";
import {
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "../../../../redux/slices/cartSlice";
import Button from "../../components/ui/Button";

const CartPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { cartData, totalPrice, itemPrice, shippingCharge, taxPrice } =
    useSelector((state: RootState) => state.cart);

  console.log(cartData);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="relative mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-orange-600 transition-colors hover:text-orange-700"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <h1 className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-xl font-bold text-orange-600 sm:text-2xl">
            <ShoppingCart size={24} />
            Your Shopping Cart
          </h1>

          <div className="w-8" />
        </div>

        {cartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-4 py-20 text-center shadow-sm">
            <ShoppingCart size={55} className="mb-4 text-gray-300" />

            <h2 className="text-xl font-semibold text-gray-800">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Looks like you haven't added anything to your cart yet.
            </p>

            <Link
              href="/"
              className="mt-6 rounded-full bg-orange-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-700"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4 lg:col-span-2">
            {cartData.map((item) => (
              <div
                key={item._id}
                className="relative flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-4 pr-8">
                  <div className="relative h-24 w-24 shrink-0 rounded-xl bg-gray-50 p-2">
                    <Image
                      src={item.image}
                      alt={item.name}
                      sizes="96px"
                      fill
                      className="object-contain p-2"
                    />
                  </div>

                  <div className="min-w-0 flex-1 pr-8">
                    <h3 className="truncate font-semibold text-gray-800">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">{item.unit}</p>

                    <p className="mt-2 font-bold text-orange-600">
                      Rs. {item.price.toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item._id))}
                    aria-label={`Remove ${item.name} from cart`}
                    className="absolute right-0 top-0 cursor-pointer text-gray-400 transition-colors hover:text-red-500 p-4 mb-4"
                  >
                    <Trash size={18} />
                  </button>
                </div>

                <div className="flex items-center justify-between sm:justify-end">
                  <div className="flex items-center gap-4 rounded-full border border-gray-200 px-2 py-1">
                    <Button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => dispatch(decreaseQuantity(item._id))}
                      className="rounded-full p-2 text-orange-600 transition-colors hover:bg-orange-50 cursor-pointer"
                    >
                      <Minus size={16} />
                    </Button>

                    <span className="min-w-5 text-center text-sm font-semibold text-gray-800">
                      {item.quantity}
                    </span>

                    <Button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      onClick={() => dispatch(increaseQuantity(item._id))}
                      className="rounded-full p-2 text-orange-600 transition-colors hover:bg-orange-50 cursor-pointer"
                    >
                      <Plus size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-6 text-lg font-bold text-gray-800">
                Order Summary
              </h2>

              <div className="flex justify-between text-sm text-gray-600">
                <span>Item Price</span>
                <span>Rs. {itemPrice.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-600">
                <span>Tax</span>
                <span>Rs. {taxPrice.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-600">
                <span>Delivery Fee</span>
                <span className="font-semibold text-green-600">
                  {shippingCharge === 0
                    ? "Free"
                    : `Rs. ${shippingCharge.toFixed(2)}`}
                </span>
              </div>

              <div className="my-5 border-t border-gray-200" />

              <div className="flex justify-between text-base font-bold text-gray-800">
                <span>Total</span>
                <span className="text-orange-600">
                  Rs. {totalPrice.toFixed(2)}
                </span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-600">
                <span>Delivery Fee</span>
                <span className="font-semibold text-green-600">
                  {shippingCharge === 0
                    ? "Free"
                    : `Rs. ${shippingCharge.toFixed(2)}`}
                </span>
              </div>

              <div className="my-5 border-t border-gray-200" />

              <Link
                href="/user/checkout"
                className="mt-6 block w-full rounded-full bg-orange-600 px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/"
                className="mt-4 block text-center text-sm font-medium text-gray-500 transition-colors hover:text-orange-600"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
