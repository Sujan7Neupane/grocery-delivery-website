import { connection, NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/dbConnect";
import { Order } from "@/app/(backend)/models/order.models";

export async function GET(req: NextRequest) {
  try {
    await connection();
    await dbConnect();

    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const status = req.nextUrl.searchParams.get("status");

    let filter = {};
    if (status && status !== "all") {
      filter = { orderStatus: status };
    }

    const orders = await Order.find(filter)
      .populate("user", "name email mobileNum")
      .populate("assignedDeliveryPerson", "name mobileNum")
      .sort({ createdAt: -1 })
      .lean();

    const counts = {
      all: await Order.countDocuments(),
      pending: await Order.countDocuments({ orderStatus: "pending" }),
      processing: await Order.countDocuments({ orderStatus: "processing" }),
      "out for delivery": await Order.countDocuments({
        orderStatus: "out for delivery",
      }),
      delivered: await Order.countDocuments({ orderStatus: "delivered" }),
      cancelled: await Order.countDocuments({ orderStatus: "cancelled" }),
    };

    return NextResponse.json({ orders, counts });
  } catch (error) {
    console.error("Get Admin Orders Error:", error);
    return NextResponse.json({ message: "Failed" }, { status: 500 });
  }
}
