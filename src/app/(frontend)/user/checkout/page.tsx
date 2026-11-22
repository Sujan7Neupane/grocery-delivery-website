"use client";

import Link from "next/link";
import { ArrowLeft, CreditCard, Truck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import CheckoutForm from "../../components/CheckoutForm";
import {
  clearCart,
  setPaymentMethod,
} from "../../../../redux/slices/cartSlice";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { initiateEsewaPayment } from "../../../../lib/esewaPayment";

const CheckoutPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const {
    cartData,
    itemPrice,
    totalPrice,
    shippingCharge,
    paymentMethod,
    shippingAddress,
  } = useSelector((state: RootState) => state.cart);
  // console.log(cartData);

  const { userData } = useSelector((state: RootState) => state.user);
  // console.log("User data:", userData);

  const [position, setPosition] = useState<[number, number] | null>(null);

  const handlePayment = async () => {
    try {
      const response = await axios.post(`/api/user/order`, {
        cartItems: cartData.map((item) => ({
          product: item._id,
          name: item.name,
          price: item.price,
          unit: item.unit,
          quantity: item.quantity,
          image: item.image,
        })),
        totalAmount: itemPrice,
        shippingAddress: {
          fullname: userData?.name || "",
          fullAddress: shippingAddress.address,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.postalCode,
          mobileNum: userData?.mobileNum,
          latitude: position?.[0],
          longitude: position?.[1],
        },
        paymentMethod,
      });

      if (paymentMethod === "cod") {
        toast.success("Order placed successfully!");
        router.push("/user/success-order");
        dispatch(clearCart());
      } else {
        const orderId = response.data._id;

        await initiateEsewaPayment(orderId);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/user/cart"
          className="mb-6 inline-flex items-center gap-2 font-medium text-orange-600 hover:text-orange-700"
        >
          <ArrowLeft size={18} />
          Back to Cart
        </Link>

        <h1 className="mb-8 text-center text-3xl font-bold text-orange-600">
          Checkout Page
        </h1>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <CheckoutForm
              cartData={cartData}
              setPosition={setPosition}
              position={position}
              onSubmit={handlePayment}
            />
          </div>

          <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
            <div>
              <h2 className="mb-4 text-lg font-semibold text-gray-800">
                Payment Method
              </h2>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => dispatch(setPaymentMethod("esewa"))}
                  className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition cursor-pointer ${
                    paymentMethod === "esewa"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-300"
                  }`}
                >
                  <CreditCard size={20} className="text-orange-600" />
                  <span className="font-medium text-gray-700">
                    Pay Online (Esewa)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(setPaymentMethod("cod"))}
                  className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-300"
                  }`}
                >
                  <Truck size={20} className="text-orange-600" />
                  <span className="font-medium text-gray-700">
                    Cash on Delivery
                  </span>
                </button>
              </div>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>Rs. {itemPrice.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>Rs. {shippingCharge.toFixed(2)}</span>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between text-lg font-bold text-gray-800">
              <span>Grand Total</span>
              <span className="text-orange-600">
                Rs. {totalPrice.toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={cartData.length === 0 || !paymentMethod}
              className="w-full rounded-full bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              Place Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
