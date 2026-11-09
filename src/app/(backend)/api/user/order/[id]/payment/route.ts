import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/dbConnect";
import { Order } from "./../../../../../models/order.models";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 },
      );
    }

    const { id } = await params;
    const order = await Order.findOne({
      _id: id,
      user: session.user.id,
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.paymentMethod !== "esewa") {
      return NextResponse.json(
        { error: "This order is not using eSewa payment." },
        { status: 400 },
      );
    }

    const product_code = process.env.ESEWA_PRODUCT_CODE;
    const secretKey = process.env.ESEWA_SECRET_KEY;
    const appUrl = process.env.APP_URL;
    if (!product_code || !secretKey || !appUrl) {
      return NextResponse.json(
        { error: "eSewa payment configuration is missing." },
        { status: 500 },
      );
    }

    const transaction_uuid = `${Date.now()}-${order._id}`;

    // Save transaction UUID in the order
    order.transactionUuid = transaction_uuid;
    await order.save();

    // console.log("Order confirmation:", order);

    const amount = Number(order.totalAmount).toFixed(2);
    const tax_amount = "0";
    const product_service_charge = "0";
    const product_delivery_charge = "0";

    const total_amount = (
      Number(amount) +
      Number(tax_amount) +
      Number(product_service_charge) +
      Number(product_delivery_charge)
    ).toFixed(2);

    const signed_field_names = "total_amount,transaction_uuid,product_code";

    const signature = crypto
      .createHmac("sha256", secretKey)
      .update(
        `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`,
      )
      .digest("base64");

    const paymentDetails = {
      amount,
      tax_amount,
      total_amount,
      transaction_uuid,
      product_code,
      product_service_charge,
      product_delivery_charge,
      success_url: `${appUrl}/api/esewa/confirm`,
      failure_url: `${appUrl}/user/orders/${order._id}`,
      signed_field_names,
      signature,
    };

    return NextResponse.json(paymentDetails);
  } catch (error) {
    console.error("Get eSewa payment details error:", error);

    return NextResponse.json(
      { error: "Failed to get eSewa payment details." },
      { status: 500 },
    );
  }
}
