import { Order } from "../../(backend)/models/order.models";
import { auth } from "../../../auth";
import { dbConnect } from "../../../lib/dbConnect";
import DeliveryServiceDashboard from "../components/DeliveryServiceDashboard";

const DELIVERY_EARNING = 40;

const DeliveryPage = async () => {
  await dbConnect();

  const session = await auth();
  const deliveryPersonId = session?.user?.id;

  const orders = deliveryPersonId
    ? await Order.find({
        assignedDeliveryPerson: deliveryPersonId,
        verifyOtp: true,
      }).select("deliveredAt")
    : [];

  const today = new Date().toDateString();

  const todayDeliveries = orders.filter(
    (order) =>
      order.deliveredAt && new Date(order.deliveredAt).toDateString() === today,
  ).length;

  const todayEarnings = todayDeliveries * DELIVERY_EARNING;

  const earningsData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const deliveries = orders.filter(
      (order) =>
        order.deliveredAt &&
        new Date(order.deliveredAt).toDateString() === date.toDateString(),
    ).length;

    return {
      date: date.toISOString().slice(0, 10),
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      deliveries,
      earnings: deliveries * DELIVERY_EARNING,
    };
  });

  const totalWeeklyDeliveries = earningsData.reduce(
    (total, item) => total + item.deliveries,
    0,
  );

  const totalWeeklyEarnings = totalWeeklyDeliveries * DELIVERY_EARNING;

  return (
    <DeliveryServiceDashboard
      earningsData={earningsData}
      todayEarnings={todayEarnings}
      todayDeliveries={todayDeliveries}
      totalWeeklyEarnings={totalWeeklyEarnings}
      totalWeeklyDeliveries={totalWeeklyDeliveries}
    />
  );
};

export default DeliveryPage;
