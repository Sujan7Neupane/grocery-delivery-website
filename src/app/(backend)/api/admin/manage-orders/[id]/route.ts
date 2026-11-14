import { NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { Order } from "../../../../models/order.models";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { orderStatus } = await req.json();

  await dbConnect();
  await Order.findByIdAndUpdate(id, { orderStatus });

  return NextResponse.json({ success: true });
}
