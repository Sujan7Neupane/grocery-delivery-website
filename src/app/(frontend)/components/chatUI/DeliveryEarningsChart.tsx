"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface EarningsData {
  date: string;
  day: string;
  deliveries: number;
  earnings: number;
}

const DeliveryEarningsChart = ({ data }: { data: EarningsData[] }) => {
  return (
    <div className="rounded-xl border border-orange-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900">Weekly Earnings</h2>
        <p className="text-sm text-gray-500">
          Your earnings over the last 7 days
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              tickFormatter={(value) => `Rs. ${value}`}
            />

            <Tooltip
              cursor={{ fill: "#f3f4f6" }}
              formatter={(value) => [`Rs. ${value}`, "Earnings"]}
              labelFormatter={(label) => `${label}`}
            />

            <Bar
              dataKey="earnings"
              fill="#f97316"
              radius={[6, 6, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DeliveryEarningsChart;
