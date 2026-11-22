import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../../../lib/dbConnect";
import { auth } from "../../../../../../../auth";
import DeliveryAssignment from "../../../../../models/deliveryAssignement.models";
import { Order } from "../../../../../models/order.models";
import emitEventHandler from "../../../../../../../lib/emitEventHandler";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ assignmentId: string }> },
) {
  try {
    const { assignmentId } = await params;
    await dbConnect();
    const session = await auth();

    const deliveryPersonId = session?.user?.id;
    if (!deliveryPersonId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 404 });
    }

    const assignment = await DeliveryAssignment.findById(assignmentId);
    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found" },
        { status: 404 },
      );
    }

    if (assignment.assignmentStatus !== "broadcasted") {
      return NextResponse.json(
        { message: "Assignment expired" },
        { status: 400 },
      );
    }

    const alreadyAssigned = await DeliveryAssignment.findOne({
      assignedTo: deliveryPersonId,
      assignmentStatus: { $nin: ["broadcasted", "completed"] },
    });

    console.log("alreadyAssigned:", alreadyAssigned);

    if (alreadyAssigned) {
      return NextResponse.json(
        { message: "Assignment already assigned to other orders." },
        { status: 400 },
      );
    }

    assignment.assignedTo = deliveryPersonId;
    assignment.assignmentStatus = "assigned";
    assignment.acceptedAt = new Date();
    await assignment.save();

    console.log("assignment:", assignment);

    const order = await Order.findById(assignment.orderId);
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    console.log(order);

    order.assignedDeliveryPerson = deliveryPersonId;
    await order.save();

    await order.populate("assignedDeliveryPerson");

    // socket to update delivery person info in order details of admin and user page
    await emitEventHandler("order-assigned", {
      orderId: order._id,
      assignedDeliveryPerson: order.assignedDeliveryPerson,
    });

    // order lageko lai aarko accept garna nadine
    await DeliveryAssignment.updateMany(
      {
        _id: { $ne: assignment._id },
        broadcastedTo: deliveryPersonId,
        assignmentStatus: "boradcasted",
      },
      {
        $pull: {
          broadcastedTo: deliveryPersonId,
        },
      },
    );

    return NextResponse.json(
      { message: "Order accepetd successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Error while accepting order:", error },
      { status: 500 },
    );
  }
}
