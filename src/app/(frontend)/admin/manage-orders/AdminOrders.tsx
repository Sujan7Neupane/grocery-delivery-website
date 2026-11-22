"use client";

import axios from "axios";
import {
  ArrowLeft,
  CalendarDays,
  Package,
  Phone,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getSocket } from "../../../../lib/socket";
import { useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";

type AdminOrder = {
  _id: string;
  user: {
    name: string;
    email: string;
    mobileNum: string;
  };
  cartItems: {
    _id: string;
    name: string;
    price: number;
    unit: string;
    quantity: number;
  }[];
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  paymentMethod: "cod" | "esewa";
  assignedDeliveryPerson?: { name: string; mobileNum?: string } | null;
  orderStatus: string;
  createdAt: string;
};

const filters = [
  "all",
  "pending",
  "processing",
  "out for delivery",
  "delivered",
  "cancelled",
];

const statusOptions = filters.filter((f) => f !== "all");

const GRID_COLS = "lg:grid-cols-[1fr_1.2fr_1.5fr_1fr_1.2fr_1.5fr]";

const AdminOrders = ({
  orders,
  counts,
  activeFilter,
}: {
  orders: AdminOrder[];
  counts: Record<string, number>;
  activeFilter: string;
}) => {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const updateStatus = async (orderId: string, orderStatus: string) => {
    setUpdatingId(orderId);
    try {
      await axios.patch(`/api/admin/manage-orders/${orderId}`, {
        orderStatus,
      });

      toast.success("Order status updated.");
      router.refresh();
    } catch (error) {
      toast.error("Could not update order status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    const socket = getSocket();
    const refresh = () => router.refresh();

    socket.on("order-assigned", refresh);

    return () => {
      socket.off("order-assigned", refresh);
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Manage Orders
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View and manage customer orders.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-orange-600" size={22} />
              <p className="text-sm text-gray-500">Total Orders</p>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {counts.all}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <Package className="text-yellow-600" size={22} />
              <p className="text-sm text-gray-500">Pending</p>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-yellow-600">
              {counts.pending}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <Package className="text-blue-600" size={22} />
              <p className="text-sm text-gray-500">Processing</p>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-blue-600">
              {counts.processing}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5">
            <div className="flex items-center gap-3">
              <Package className="text-green-600" size={22} />
              <p className="text-sm text-gray-500">Delivered</p>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {counts.delivered}
            </h2>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((item) => (
            <Link
              key={item}
              href={`?status=${item}`}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                activeFilter === item
                  ? "bg-green-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item} ({counts[item]})
            </Link>
          ))}
        </div>

        <div>
          <div
            className={`mb-3 hidden gap-4 px-5 text-xs font-semibold uppercase text-gray-500 lg:grid ${GRID_COLS}`}
          >
            <p>Order</p>
            <p>Customer</p>
            <p>Items</p>
            <p>Total</p>
            <p>Payment</p>
            <p>Order Status</p>
          </div>

          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className={`grid gap-4 rounded-xl border border-gray-100 bg-white p-4 text-sm shadow-md transition hover:shadow-lg sm:p-5 lg:items-start ${GRID_COLS}`}
              >
                <div>
                  <p className="text-xs text-gray-500 lg:hidden">Order ID</p>
                  <p className="font-semibold text-gray-900">
                    #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                    <CalendarDays size={14} />
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 lg:bg-transparent lg:p-0">
                  <p className="mb-2 text-xs font-semibold uppercase text-gray-500 lg:hidden">
                    Customer
                  </p>
                  <p className="font-semibold text-gray-800">
                    {order.user.name}
                  </p>
                  <p className="mt-1 break-all text-xs text-gray-500">
                    {order.user.email}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {order.user.mobileNum || "No phone number"}
                  </p>
                </div>

                <div>
                  <p className="mb-3 text-xs font-semibold uppercase text-gray-500 lg:hidden">
                    Ordered Items
                  </p>
                  <div className="space-y-3 lg:space-y-2">
                    {order.cartItems.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.quantity} {item.unit} × Rs. {item.price}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-gray-800 lg:hidden">
                          Rs. {item.quantity * item.price}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 lg:block lg:border-0 lg:pt-0">
                  <p className="text-sm font-medium text-gray-600 lg:hidden">
                    Total Amount
                  </p>
                  <p className="text-lg font-bold text-gray-900 lg:text-sm lg:font-semibold">
                    Rs. {order.totalAmount}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-gray-500 lg:hidden">
                    Payment
                  </p>
                  <p className="font-medium text-gray-800">
                    {order.paymentMethod === "esewa"
                      ? "eSewa"
                      : "Cash on Delivery"}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      order.paymentStatus === "paid"
                        ? "bg-green-100 text-green-700"
                        : order.paymentStatus === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : order.paymentStatus === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="mb-2 text-xs text-gray-500 lg:hidden">
                      Order Status
                    </p>
                    <select
                      value={order.orderStatus}
                      disabled={updatingId === order._id}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-semibold capitalize outline-none disabled:opacity-50 ${
                        order.orderStatus === "delivered"
                          ? "bg-green-100 text-green-700"
                          : order.orderStatus === "processing"
                            ? "bg-blue-100 text-blue-700"
                            : order.orderStatus === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : order.orderStatus === "out for delivery"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-red-100 text-red-700"
                      }`}
                    >
                      {statusOptions.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-white text-gray-800"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {order.assignedDeliveryPerson && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                        <UserCheck size={14} />
                        Delivery Partner
                      </p>

                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold uppercase text-white">
                          {order.assignedDeliveryPerson.name?.charAt(0)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {order.assignedDeliveryPerson.name}
                          </p>

                          {order.assignedDeliveryPerson.mobileNum ? (
                            <a
                              href={`tel:${order.assignedDeliveryPerson.mobileNum}`}
                              className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition hover:text-blue-800 hover:underline"
                            >
                              <Phone size={12} />
                              {order.assignedDeliveryPerson.mobileNum}
                            </a>
                          ) : (
                            <p className="mt-0.5 text-xs text-gray-400">
                              No phone number
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {orders.length === 0 && (
            <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center shadow-md">
              <ShoppingBag size={48} className="mx-auto text-gray-300" />
              <h2 className="mt-4 text-lg font-bold text-gray-800">
                No orders found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                There are no orders under this status.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
