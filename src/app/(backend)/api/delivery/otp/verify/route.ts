import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { auth } from "../../../../../../auth";
import { Order } from "../../../../models/order.models";
import DeliveryAssignment from "../../../../models/deliveryAssignement.models";
import emitEventHandler from "../../../../../../lib/emitEventHandler";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId, otp } = await request.json();

    if (!orderId || !otp) {
      return NextResponse.json(
        { message: "Order ID and OTP are required" },
        { status: 400 },
      );
    }

    const order = await Order.findById(orderId).populate("user", "socketId");

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    if (String(order.assignedDeliveryPerson) !== session.user.id) {
      return NextResponse.json(
        { message: "This order is not assigned to you" },
        { status: 403 },
      );
    }

    if (order.orderStatus === "delivered") {
      return NextResponse.json(
        { message: "Order is already delivered" },
        { status: 400 },
      );
    }

    if (!order.deliveryOtp) {
      return NextResponse.json(
        { message: "No OTP has been sent for this order" },
        { status: 400 },
      );
    }

    if (order.deliveryOtp !== String(otp).trim()) {
      return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    }

    order.orderStatus = "delivered";
    order.deliveredAt = new Date();
    order.verifyOtp = true;
    order.paymentStatus = "paid";
    await order.save();
    const assignmentResult = await DeliveryAssignment.updateOne(
      {
        orderId,
      },
      {
        $set: {
          assignedTo: null,
          assignmentStatus: "completed",
        },
      },
    );
    console.log("assignment updated:", assignmentResult.matchedCount);

    try {
      if (order.user?.socketId) {
        await emitEventHandler(
          "order-status-update",
          { orderId: String(order._id), orderStatus: order.orderStatus },
          order.user.socketId,
        );
      }

      await emitEventHandler("order-updated", { orderId: String(order._id) });
    } catch (error) {
      console.error("Socket notify failed:", error);
    }
    return NextResponse.json({ message: "Order delivered successfully" });
  } catch (error) {
    console.error("Verify OTP error:", error);

    return NextResponse.json(
      { message: "Failed to verify OTP" },
      { status: 500 },
    );
  }
}
