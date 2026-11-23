"use client";

import { useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface AdminDashboardProps {
  earnings: {
    today: number;
    weekly: number;
    total: number;
  };
  stats: {
    title: string;
    value: number;
  }[];
  chartData: {
    day: string;
    orders: number;
  }[];
  revenueData: {
    day: string;
    revenue: number;
  }[];
}

type SalesPeriod = "today" | "weekly" | "total";

const AdminDashboardClient = ({
  earnings,
  stats,
  chartData,
  revenueData,
}: AdminDashboardProps) => {
  const [filter, setFilter] = useState<SalesPeriod>("weekly");

  const currentEarnings =
    filter === "today"
      ? earnings.today
      : filter === "weekly"
        ? earnings.weekly
        : earnings.total;

  const title =
    filter === "today"
      ? "Today's Total Earnings"
      : filter === "weekly"
        ? "Weekly Total Earnings"
        : "Total Earnings";

  return (
    <div className="pt-10 w-[90%] md:w-[80%] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
        <h1 className="text-2xl font-semibold text-gray-600">
          Admin Dashboard
        </h1>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as SalesPeriod)}
          className="border border-orange-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-orange-500 outline-none transition w-full sm:w-auto"
        >
          <option value="today">Today's Earning</option>
          <option value="weekly">Last 7 days</option>
          <option value="total">Total earnings</option>
        </select>
      </div>

      <div className="bg-orange-50 border border-orange-300 rounded-xl p-6 mb-4">
        <p className="text-gray-400 text-sm mb-3 text-center">{title}</p>

        <h2 className="text-2xl font-bold text-gray-600 text-center">
          Rs. {currentEarnings.toLocaleString("en-NP")}
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-orange-50 border border-orange-200 rounded-xl p-5"
          >
            <p className="text-sm text-gray-500 mb-3 text-center sm:text-left">
              {stat.title}
            </p>

            <h2 className="text-2xl font-bold text-gray-600 text-center sm:text-left">
              {stat.value.toLocaleString("en-NP")}
            </h2>
          </div>
        ))}
      </div>

      {/* Bar graph */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5 mb-10">
        {/* Orders Chart */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-md p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-1">
            Orders Overview
          </h2>

          <p className="text-sm text-gray-400 mb-6">Last 7 days</p>

          <div className="w-full h-70">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar
                  dataKey="orders"
                  name="Orders"
                  fill="#fb923c"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-md p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-1">
            Revenue Overview
          </h2>

          <p className="text-sm text-gray-400 mb-6">Last 7 days</p>

          <div className="w-full h-70">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    `Rs. ${value.toLocaleString("en-NP")}`
                  }
                />
                <Tooltip
                  formatter={(value) => [
                    `Rs. ${Number(value).toLocaleString("en-NP")}`,
                    "Revenue",
                  ]}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#f97316"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardClient;
