import { auth } from "../../../../../auth";
import { dbConnect } from "../../../../../lib/dbConnect";
import DeliveryAssignment from "../../../models/deliveryAssignement.models";
import { NextResponse } from "next/server";

export async function GET() {
  try {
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
        select: "items totalPrice orderStatus shippingAddress",
        populate: {
          path: "shippingAddress",
          select: "address city state postalCode position longitude latitude",
        },
      })
      .lean();

    if (!activeAssignment) {
      return NextResponse.json(
        { message: "No active assignment found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        assignmentId: activeAssignment._id,
        order: activeAssignment.orderId,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET ACTIVE ASSIGNMENT ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
