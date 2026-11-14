import { NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { Order } from "../../../../models/order.models";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { orderStatus } = await req.json();

  const order = await Order.findById(id).populate("user");

  if (!order) {
    return NextResponse.json({ message: "Order not found" }, { status: 400 });
  }

  await dbConnect();
  await Order.findByIdAndUpdate(id, { orderStatus });

  let availableDeliveryServices: any = [];
  if (orderStatus === "out of delivery" && !order.assignment) {
    // find nearest and only available delivery person
  }

  return NextResponse.json({ success: true });
}
