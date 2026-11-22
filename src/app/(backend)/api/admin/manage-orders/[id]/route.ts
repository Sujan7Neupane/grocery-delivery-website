import { NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { Order } from "../../../../models/order.models";
import { User } from "../../../../models/user.models";
import DeliveryAssignment from "../../../../models/deliveryAssignement.models";
import emitEventHandler from "../../../../../../lib/emitEventHandler";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const { id } = await params;
    const { orderStatus } = await req.json();

    const order = await Order.findById(id).populate("user", "socketId");

    // console.log("Order ID:", id);
    // console.log("Found order:", order);

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    order.orderStatus = orderStatus;

    // sending notification to delivery services
    let availableDeliveryPayload: any[] = [];
    let availableDeliveryServices: any[] = [];

    if (orderStatus === "out for delivery" && !order.assignment) {
      // find nearest and only available delivery person
      const { latitude, longitude } = order.shippingAddress;

      const nearbyDeliveryGuys = await User.find({
        role: "DELIVERYGUY",
        location: {
          $near: {
            //find nearby user
            $geometry: {
              //based on the location
              type: "Point",
              coordinates: [Number(longitude), Number(latitude)],
            },
            $maxDistance: 10000, //within 10km
          },
        },
      });

      // filter out delivery guy who is already delivering the item
      const nearByIds = nearbyDeliveryGuys.map((deli) => deli._id);

      // check nearby deliery guy with the existing user inside nearbydeliveryguys
      const alreadyDeliveringGuys = await DeliveryAssignment.find({
        assignedTo: {
          $in: nearByIds, //checks each id in nearByIds
        },
        assignmentStatus: { $nin: ["broadcasted", "completed"] },
      }).distinct("assignedTo"); //only assigned to is kept inside alreadyDeliveyGuys variable

      // keep all already delivering guys
      const alreadyDeliveringGuysSet = new Set(
        alreadyDeliveringGuys.map((deli) => String(deli)),
      );

      availableDeliveryServices = nearbyDeliveryGuys.filter(
        (d) => !alreadyDeliveringGuysSet.has(String(d._id)),
      );
      // console.log("Nearby delivery guys:", nearbyDeliveryGuys.length);
      // console.log("Already delivering:", alreadyDeliveringGuys.length);
      // console.log("Available delivery guys:", availableDeliveryServices.length);

      const allCurrentAvailableDelivery = availableDeliveryServices.map(
        (deli) => deli._id,
      );

      if (allCurrentAvailableDelivery.length === 0) {
        return NextResponse.json(
          {
            message: "No current available delivery services.",
          },
          { status: 404 },
        );
      }

      const deliveryAssignement = await DeliveryAssignment.create({
        orderId: order._id,
        notifiedDeliveryPersons: allCurrentAvailableDelivery,
        assignmentStatus: "broadcasted",
      });

      order.assignment = deliveryAssignement._id;

      availableDeliveryPayload = availableDeliveryServices.map((deli) => ({
        id: deli._id,
        name: deli.name,
        mobile: deli.mobileNum,
        latitude: deli.location.coordinates[1],
        longitude: deli.location.coordinates[0],
      }));

      await deliveryAssignement.populate("orderId");
    }

    await order.save();

    // Notify each delivery person who received the assignment
    for (const deli of availableDeliveryServices) {
      // console.log("Delivery person:", deli.name);
      // console.log("Socket ID:", deli.socketId);

      if (!deli.socketId) continue;

      await emitEventHandler(
        "new-assignment",
        { assignmentId: String(order.assignment) },
        deli.socketId,
      );

      // console.log("Assignment notification sent");
    }

    // Notify only the customer who owns the order
    if (order.user?.socketId) {
      await emitEventHandler(
        "order-status-update",
        { orderId: String(order._id), orderStatus: order.orderStatus },
        order.user.socketId,
      );
    }

    return NextResponse.json(
      {
        success: true,
        assignment: order.assignment,
        availableDeliveryPersons: availableDeliveryPayload,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
