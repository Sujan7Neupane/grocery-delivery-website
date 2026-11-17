import { DeliveryAssignment } from "./DeliveryServiceDashboard";
import { MapPin, User, Phone, Package } from "lucide-react";
import Button from "./ui/Button";

interface AssignmentProps {
  assignment: DeliveryAssignment;
}

const DeliveryServiceDashboardCard = ({ assignment }: AssignmentProps) => {
  const { orderId: order } = assignment;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4 lg:w-1/4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <Package size={22} />
          </div>

          <div>
            <p className="text-xs text-gray-400">Order ID</p>
            <p className="font-semibold text-gray-900">
              #{order._id.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-2 lg:border-l lg:border-gray-100 lg:pl-6">
          <div className="flex items-start gap-2">
            <User size={16} className="mt-0.5 shrink-0 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {order.shippingAddress.fullname}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Phone size={16} className="mt-0.5 shrink-0 text-gray-400" />
            <p className="text-sm text-gray-600">
              {order.shippingAddress.mobileNum}
            </p>
          </div>

          <div className="flex items-start gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
            <p className="text-sm text-gray-600">
              {order.shippingAddress.fullAddress}, {order.shippingAddress.city}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 lg:w-44 lg:flex-col lg:items-start lg:border-l lg:border-gray-100 lg:pl-6">
          <div>
            <p className="text-xs text-gray-400">Order Amount</p>
            <p className="text-lg font-bold text-green-600">
              Rs. {order.totalAmount}
            </p>
          </div>
        </div>

        <div className="flex gap-3 lg:w-52 lg:border-l lg:border-gray-100 lg:pl-6">
          <Button className="flex-1 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
            Reject
          </Button>

          <Button className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryServiceDashboardCard;
