import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../../lib/dbConnect";
import { Order } from "../../../../models/order.models";
import { sendMail } from "../../../../../../lib/nodemailer";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { message: "Order ID is required" },
        { status: 400 },
      );
    }

    const order = await Order.findById(orderId).populate("user");

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    const otp = String(Math.floor(1000 + Math.random() * 9000));

    order.deliveryOtp = otp;
    await order.save();

    const html = `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
    <h2 style="color: #ea580c; margin: 0 0 16px;">GrosDoor</h2>

    <p style="font-size: 16px; color: #333;">Hi ${order.user.name || "there"},</p>

    <p style="font-size: 15px; color: #555;">
      Thank you for ordering from GrosDoor!
    </p>

    <p style="font-size: 15px; color: #555;">Your code is:</p>

    <div style="text-align: center; margin: 24px 0;">
      <span style="display: inline-block; padding: 12px 28px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #ea580c; background: #fff7ed; border-radius: 8px;">
        ${otp}
      </span>
    </div>

    <p style="font-size: 15px; color: #555;">
      Please share this code with the delivery person only.
    </p>

    <p style="font-size: 15px; color: #555; margin-top: 24px;">Thank you!</p>
  </div>
`;

    await sendMail(order.user.email, "Your GrosDoor delivery code", html);

    return NextResponse.json({ message: "OTP sent to customer" });
  } catch (error) {
    console.error("Send OTP error:", error);

    return NextResponse.json(
      { message: "Failed to send OTP" },
      { status: 500 },
    );
  }
}
