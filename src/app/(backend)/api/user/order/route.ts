import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { auth } from "../../../../../auth";
import { User } from "../../../models/user.models";
import { Order } from "../../../models/order.models";
import emitEventHandler from "../../../../../lib/emitEventHandler";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { cartItems, paymentMethod, totalAmount, shippingAddress } =
      await request.json();

    if (!cartItems || !totalAmount || !paymentMethod || !shippingAddress) {
      return NextResponse.json(
        { message: "Please provide all required fields" },
        { status: 400 },
      );
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ message: "User not found!" }, { status: 404 });
    }

    const order = await Order.create({
      user: session?.user?.id,
      cartItems,
      paymentMethod,
      totalAmount,
      shippingAddress,
    });

    await emitEventHandler("new-order", order);

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Order error:", error);

    return NextResponse.json(
      { message: "Internal server error!" },
      { status: 500 },
    );
  }
}
