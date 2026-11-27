import { auth } from "../../../../../auth";
import { dbConnect } from "../../../../../lib/dbConnect";
import DeliveryAssignment from "../../../models/deliveryAssignement.models";
import { connection, NextResponse } from "next/server";

export async function GET() {
  try {
    await connection();
    await dbConnect();

    const session = await auth();

    const deliveryPersonId = session?.user?.id;

    if (!deliveryPersonId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const activeAssignment = await DeliveryAssignment.findOne({
      assignedTo: deliveryPersonId,
      assignmentStatus: "assigned",
    })
      .populate({
        path: "orderId",
        select:
          "cartItems totalAmount orderStatus shippingAddress verifyOtp paymentMethod paymentStatus",
      })
      .lean();

    if (!activeAssignment) {
      return NextResponse.json({ order: null });
    }

    const order = activeAssignment.orderId as any;

    return NextResponse.json({
      assignmentId: activeAssignment._id,
      order: {
        _id: order._id,
        cartItems: order.cartItems,
        totalAmount: order.totalAmount,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        shippingAddress: order.shippingAddress,
        verifyOtp: order.verifyOtp ?? false,
      },
    });
  } catch (error) {
    console.error("GET ACTIVE ASSIGNMENT ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
