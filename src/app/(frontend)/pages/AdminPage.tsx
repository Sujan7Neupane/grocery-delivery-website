import { Order } from "../../(backend)/models/order.models";
import { User } from "../../(backend)/models/user.models";
import { dbConnect } from "../../../lib/dbConnect";
import AdminDashboardClient from "../components/client/AdminDashboardClient";

const AdminPage = async () => {
  await dbConnect();

  const orders = await Order.find({});

  const users = await User.find({ role: "user" });

  const totalOrders = orders.length;
  const totalCustomers = users.length;

  const pendingDeliveries = orders.filter(
    (order) => order.orderStatus === "pending",
  ).length;

  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0,
  );

  const today = new Date();

  const startingDay = new Date(today);
  startingDay.setHours(0, 0, 0, 0);

  const sevenDays = new Date(today);
  sevenDays.setDate(today.getDate() - 6);
  sevenDays.setHours(0, 0, 0, 0);

  // Today's earnings
  const totalTodayOrders = orders.filter(
    (order) => new Date(order.createdAt) >= startingDay,
  );

  const totalTodayRevenue = totalTodayOrders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0,
  );

  // Weekly earnings
  const totalWeeklyOrders = orders.filter(
    (order) => new Date(order.createdAt) >= sevenDays,
  );

  const totalWeeklyRevenue = totalWeeklyOrders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0,
  );

  // Dashboard statistics
  const stats = [
    { title: "Total Orders", value: totalOrders },
    { title: "Total Customers", value: totalCustomers },
    { title: "Pending Deliveries", value: pendingDeliveries },
  ];

  // Orders and revenue for the last 7 days
  const statsPerDay = [];
  const revenuePerDay = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    const dailyOrders = orders.filter(
      (order) =>
        new Date(order.createdAt) >= date &&
        new Date(order.createdAt) < nextDay,
    );

    const day = date.toLocaleDateString("en-US", {
      weekday: "short",
    });

    const totalOrderCount = dailyOrders.length;

    const dailyRevenue = dailyOrders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0,
    );

    statsPerDay.push({
      day,
      orders: totalOrderCount,
    });

    revenuePerDay.push({
      day,
      revenue: dailyRevenue,
    });
  }

  return (
    <div>
      <AdminDashboardClient
        earnings={{
          today: totalTodayRevenue,
          weekly: totalWeeklyRevenue,
          total: totalRevenue,
        }}
        stats={stats}
        chartData={statsPerDay}
        revenueData={revenuePerDay}
      />
    </div>
  );
};

export default AdminPage;
