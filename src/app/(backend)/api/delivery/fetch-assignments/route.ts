import { connection, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { dbConnect } from "../../../../../lib/dbConnect";
import DeliveryAssignment from "../../../models/deliveryAssignement.models";

export async function GET() {
  try {
    await connection();
    await dbConnect();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const activeAssignment = await DeliveryAssignment.findOne({
      assignedTo: session.user.id,
      assignmentStatus: "assigned",
    }).populate("orderId", "shippingAddress cartItems totalAmount");

    if (activeAssignment?.orderId) {
      return NextResponse.json([activeAssignment], { status: 200 });
    }

    const assignments = await DeliveryAssignment.find({
      notifiedDeliveryPersons: session.user.id,
      assignmentStatus: "broadcasted",
    })
      .populate("orderId", "shippingAddress cartItems totalAmount")
      .sort({ createdAt: -1 });

    // console.log(assignments);

    const validAssignment = assignments.filter((a) => a.orderId);

    return NextResponse.json(validAssignment, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Error while fetching assignments" },
      { status: 500 },
    );
  }
}
