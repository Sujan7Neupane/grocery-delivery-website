import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { auth } from "../../../../../../auth";
import { Order } from "../../../../models/order.models";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const order = await Order.findOne({ _id: id, user: session.user.id });
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Get order error:", error);

    return NextResponse.json(
      { message: "Internal server error!" },
      { status: 500 },
    );
  }
}
