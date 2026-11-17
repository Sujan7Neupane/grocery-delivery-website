"use client";

import Link from "next/link";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";

const OrderSuccess = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 size={48} className="text-green-600" />
        </div>

        <h1 className="mb-3 text-3xl font-bold text-gray-800">
          Order Placed Successfully!
        </h1>

        <p className="mb-8 leading-relaxed text-gray-500">
          Thank you for shopping with GrosDoor. Your order has been received and
          is being processed. We'll get your groceries ready for delivery!
        </p>

        <div className="mb-8 flex items-center gap-4 rounded-xl bg-orange-50 p-4 text-left">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100">
            <Package size={24} className="text-orange-600" />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800">What's next?</h3>
            <p className="text-sm text-gray-500">
              You can track your order from your orders page.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/user/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
          >
            <Package size={18} />
            My Orders
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
