import { ArrowLeft, CalendarDays, Package, ShoppingBag } from "lucide-react";
import Link from "next/link";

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

const AdminOrders = ({
  orders,
  counts,
  activeFilter,
}: {
  orders: AdminOrder[];
  counts: Record<string, number>;
  activeFilter: string;
}) => {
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
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition cursor-pointer ${
                activeFilter === item
                  ? "bg-green-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item} ({counts[item]})
            </Link>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="divide-y divide-gray-100 lg:hidden mb-2">
                {orders.map((order) => (
                  <div key={order._id} className="space-y-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-gray-500">Order ID</p>
                        <p className="font-semibold text-gray-900">
                          #{order._id.slice(-8)}
                        </p>
                      </div>

                      <p className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays size={14} />
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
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
                      <p className="mb-3 text-xs font-semibold uppercase text-gray-500">
                        Ordered Items
                      </p>

                      <div className="space-y-3">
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

                            <p className="shrink-0 text-sm font-medium text-gray-800">
                              Rs. {item.quantity * item.price}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                      <p className="text-sm font-medium text-gray-600">
                        Total Amount
                      </p>
                      <p className="text-lg font-bold text-gray-900">
                        Rs. {order.totalAmount}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="mb-2 text-xs text-gray-500">Payment</p>

                        <p className="text-sm font-medium text-gray-800">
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

                      <div>
                        <p className="mb-2 text-xs text-gray-500">
                          Order Status
                        </p>

                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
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
                          {order.orderStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-250 text-left">
                  <thead className="border-b border-gray-100 bg-gray-50">
                    <tr className="text-xs font-semibold uppercase text-gray-500">
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Items</th>
                      <th className="px-5 py-4">Total</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4">Order Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr key={order._id} className="text-sm">
                        <td className="px-5 py-5">
                          <p className="font-semibold text-gray-900">
                            #{order._id.slice(-8)}
                          </p>
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                            <CalendarDays size={14} />
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <p className="font-semibold text-gray-800">
                            {order.user.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {order.user.email}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {order.user.mobileNum || "No phone number"}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <div className="space-y-2">
                            {order.cartItems.map((item) => (
                              <div key={item._id}>
                                <p className="font-medium text-gray-800">
                                  {item.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {item.quantity} {item.unit} × Rs. {item.price}
                                </p>
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="px-5 py-5 font-semibold text-gray-900">
                          Rs. {order.totalAmount}
                        </td>

                        <td className="px-5 py-5">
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
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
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
                            {order.orderStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {orders.length === 0 && (
                <div className="px-6 py-16 text-center">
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
      </div>
    </div>
  );
};

export default AdminOrders;
