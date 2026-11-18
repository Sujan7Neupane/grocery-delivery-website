import { DeliveryAssignment } from "./DeliveryServiceDashboard";
import { MapPin, User, Phone, Package } from "lucide-react";
import AssignmentAcceptDecline from "./client/AssignmentAcceptDecline";

interface AssignmentProps {
  assignment: DeliveryAssignment;
  onAccepted?: () => void;
}

const DeliveryServiceDashboardCard = ({
  assignment,
  onAccepted,
}: AssignmentProps) => {
  const { orderId: order } = assignment;
  const isActive = assignment.assignmentStatus === "assigned";

  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
        isActive ? "border-green-300 ring-1 ring-green-200" : "border-gray-200"
      }`}
    >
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
            <p className="text-sm font-medium text-gray-900">
              {order.shippingAddress.fullname}
            </p>
          </div>

          <div className="flex items-start gap-2">
            <Phone size={16} className="mt-0.5 shrink-0 text-gray-400" />
            {isActive ? (
              <a
                href={`tel:${order.shippingAddress.mobileNum}`}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                {order.shippingAddress.mobileNum}
              </a>
            ) : (
              <p className="text-sm text-gray-600">
                {order.shippingAddress.mobileNum}
              </p>
            )}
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
          {isActive ? (
            <span className="inline-flex w-full items-center justify-center rounded-lg bg-green-100 px-4 py-2.5 text-sm font-semibold text-green-700">
              In progress
            </span>
          ) : (
            <AssignmentAcceptDecline
              assignmentId={assignment._id}
              onAccepted={onAccepted}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryServiceDashboardCard;
