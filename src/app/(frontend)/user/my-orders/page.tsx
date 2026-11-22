import {
  CalendarDays,
  ChevronRight,
  ShoppingBag,
  ArrowLeft,
  UserCheck,
  Phone,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/dbConnect";
import { Order } from "@/app/(backend)/models/order.models";
import { redirect } from "next/navigation";
import OrderStatusSocketListener from "../../components/socket/OrderStatusSocketListener";
import OrderAssignedListener from "../../components/socket/OrderAssignedListener";

type CartItem = {
  _id: string;
  product: string;
  name: string;
  price: number;
  unit: string;
  image: string;
  quantity: number;
};

interface SerializedOrder {
  _id: string;
  user: string;
  cartItems: CartItem[];
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed";
  paymentMethod: "cod" | "esewa";
  totalAmount: number;
  assignedDeliveryPerson: {
    name: string;
    mobileNum: string;
  };
  createdAt: string;
  updatedAt: string;
}

const MyOrders = async () => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  await dbConnect();

  const orders: SerializedOrder[] = JSON.parse(
    JSON.stringify(
      await Order.find({ user: userId })
        .populate("assignedDeliveryPerson", "name mobileNum")
        .sort({ createdAt: -1 })
        .lean(),
    ),
  );

  const orderProcessing = orders.filter(
    (order) => order.orderStatus === "processing",
  ).length;

  const orderDelivered = orders.filter(
    (order) => order.orderStatus === "delivered",
  ).length;

  const isInProgress = (status: string) =>
    status === "processing" || status === "out for delivery";

  return (
    <>
      <OrderStatusSocketListener userId={userId} />
      <OrderAssignedListener userId={userId} />
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600 mb-4"
          >
            <ArrowLeft size={18} />
            Back
          </Link>
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Track and manage your grocery orders.
            </p>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-5">
              <p className="text-sm text-gray-500">Total Orders</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">
                {orders.length}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5">
              <p className="text-sm text-gray-500">Delivered</p>
              <h2 className="mt-2 text-2xl font-bold text-green-600">
                {orderDelivered}
              </h2>
            </div>

            <div className="col-span-2 rounded-xl border border-gray-100 bg-white p-5 sm:col-span-1">
              <p className="text-sm text-gray-500">Processing</p>
              <h2 className="mt-2 text-2xl font-bold text-blue-600">
                {orderProcessing}
              </h2>
            </div>
          </div>

          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium text-gray-400">
                      ORDER ID
                    </p>
                    <h3 className="mt-1 font-bold text-gray-900">
                      #{order._id.slice(-6).toUpperCase()}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={15} />
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        order.orderStatus === "delivered"
                          ? "bg-green-100 text-green-700"
                          : order.orderStatus === "processing"
                            ? "bg-blue-100 text-blue-700"
                            : order.orderStatus === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : order.orderStatus === "cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.orderStatus}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        order.paymentStatus === "paid"
                          ? "bg-green-100 text-green-700"
                          : order.paymentStatus === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : order.paymentStatus === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="px-2 mt-2">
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

                <div className="flex border-t border-gray-100 px-5 py-4">
                  {isInProgress(order.orderStatus) &&
                    order.assignedDeliveryPerson && (
                      <Link
                        href={`/user/my-orders/${order._id}/track`}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                      >
                        <MapPin size={16} />
                        Track Order
                      </Link>
                    )}
                </div>

                <div className="space-y-4 p-5">
                  {order.cartItems.map((item: CartItem) => (
                    <div key={item._id} className="flex items-center gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-lg border border-gray-100 object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <h4 className="truncate font-semibold text-gray-800">
                          {item.name}
                        </h4>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.quantity} {item.unit} × Rs. {item.price}
                        </p>
                      </div>

                      <p className="font-semibold text-gray-800">
                        Rs. {item.quantity * item.price}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-gray-100 bg-gray-50/70 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-gray-500">
                      Payment Method:{" "}
                      {order.paymentMethod === "cod"
                        ? "Cash On Delivery"
                        : "eSewa"}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">Total Amount</p>
                    <p className="text-xl font-bold text-gray-900">
                      Rs. {order.totalAmount}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 cursor-pointer"
                  >
                    View Details
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {orders.length === 0 && (
            <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center">
              <ShoppingBag size={48} className="mx-auto text-gray-300" />
              <h2 className="mt-4 text-lg font-bold text-gray-800">
                No orders yet
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                You haven't placed any orders yet. Start shopping!
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MyOrders;
