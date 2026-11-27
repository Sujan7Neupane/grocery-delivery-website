import { connection, NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { dbConnect } from "@/lib/dbConnect";
import { Order } from "@/app/(backend)/models/order.models";

export async function GET(request: NextRequest) {
  try {
    await connection();
    await dbConnect();

    const data = request.nextUrl.searchParams.get("data");
    console.log(data);
    if (!data) {
      return NextResponse.json(
        { error: "Payment data is missing." },
        { status: 400 },
      );
    }

    const secretKey = process.env.ESEWA_SECRET_KEY;
    const productCode = process.env.ESEWA_PRODUCT_CODE;
    const appUrl = process.env.APP_URL;

    if (!secretKey || !productCode || !appUrl) {
      return NextResponse.json(
        { error: "eSewa settings are missing in .env file." },
        { status: 500 },
      );
    }

    const decodedText = Buffer.from(data, "base64").toString("utf-8");
    const paymentData = JSON.parse(decodedText);

    const status = paymentData.status;
    const totalAmount = paymentData.total_amount;
    const transactionUuid = paymentData.transaction_uuid;
    const productCodeFromEsewa = paymentData.product_code;
    const signedFieldNames = paymentData.signed_field_names;
    const signature = paymentData.signature;

    if (
      !status ||
      !totalAmount ||
      !transactionUuid ||
      !productCodeFromEsewa ||
      !signedFieldNames ||
      !signature
    ) {
      return NextResponse.json(
        { error: "Invalid response from eSewa." },
        { status: 400 },
      );
    }

    const message = `transaction_code=${paymentData.transaction_code},status=${paymentData.status},total_amount=${paymentData.total_amount},transaction_uuid=${paymentData.transaction_uuid},product_code=${paymentData.product_code},signed_field_names=${paymentData.signed_field_names}`;
    // console.log(message);

    const ourSignature = crypto
      .createHmac("sha256", secretKey)
      .update(message)
      .digest("base64");

    if (ourSignature !== signature) {
      return NextResponse.json(
        { error: "Signature does not match." },
        { status: 400 },
      );
    }

    const order = await Order.findOne({
      transactionUuid: transactionUuid,
      paymentMethod: "esewa",
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    // console.log(order);

    const paidAmount = Number(String(totalAmount).replace(/,/g, ""));
    const orderAmount = Number(order.totalAmount);

    if (productCodeFromEsewa !== productCode) {
      return NextResponse.json(
        { error: "Product code does not match." },
        { status: 400 },
      );
    }

    if (paidAmount !== orderAmount) {
      return NextResponse.json(
        { error: "Paid amount does not match the order amount." },
        { status: 400 },
      );
    }

    if (status !== "COMPLETE") {
      return NextResponse.redirect(
        `${appUrl}/user/orders/${order._id}?payment=failed`,
      );
    }

    const statusUrl = new URL(
      "https://rc.esewa.com.np/api/epay/transaction/status/",
    );
    statusUrl.searchParams.set("product_code", productCode);
    statusUrl.searchParams.set("total_amount", String(totalAmount));
    statusUrl.searchParams.set("transaction_uuid", transactionUuid);

    const response = await fetch(statusUrl.toString(), {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not check the payment with eSewa.");
    }

    const result = await response.json();

    const isStatusOk = result.status === "COMPLETE";
    const isUuidOk = result.transaction_uuid === transactionUuid;
    const isProductOk = result.product_code === productCode;
    const isAmountOk = Number(result.total_amount) === orderAmount;

    if (!isStatusOk || !isUuidOk || !isProductOk || !isAmountOk) {
      return NextResponse.redirect(
        `${appUrl}/user/orders/${order._id}?payment=failed`,
      );
    }

    if (order.paymentStatus !== "paid") {
      order.paymentStatus = "paid";
      await order.save();
    }

    return NextResponse.redirect(
      `${appUrl}/user/success-order?orderId=${order._id}`,
    );
  } catch (error) {
    console.error("eSewa error:", error);

    return NextResponse.json(
      { error: "Something went wrong while checking the payment." },
      { status: 500 },
    );
  }
}
