import { connection } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminOrders from "./AdminOrders";
import AdminOrdersSocketListener from "../../components/socket/AdminOrdersSocketListener";

// export const instant = false; //recommended by nextjs docs - uncached data during prerendering or a navigation

const ManageOrders = async ({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) => {
  await connection();

  const { status = "all" } = await searchParams;

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie") || "";

  const response = await fetch(
    `${process.env.APP_URL}/api/admin/manage-orders?status=${status}`,
    { headers: { cookie }, cache: "no-store" },
  );

  if (response.status === 401 || response.status === 403) {
    redirect("/unauthorized");
  }

  if (!response.ok) {
    throw new Error("Failed to fetch admin orders");
  }

  const data = await response.json();

  return (
    <>
      <AdminOrdersSocketListener />
      <AdminOrders
        orders={data.orders}
        counts={data.counts}
        activeFilter={status}
      />
    </>
  );
};

export default ManageOrders;
