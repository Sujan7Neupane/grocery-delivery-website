import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { ChatMessage } from "../../../models/chatMessage.models";
import { Order } from "../../../models/order.models";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { roomId } = await request.json();

    const room = await Order.findById(roomId);
    if (!room) {
      return NextResponse.json(
        {
          message: "Room not found",
        },
        { status: 400 },
      );
    }

    const messages = await ChatMessage.find({
      roomId: room._id,
    });

    return NextResponse.json(messages, { status: 200 });
  } catch (error) {
    console.error("Error while fetching message :", error);

    return NextResponse.json(
      { error: "Failed to fetch message" },
      { status: 500 },
    );
  }
}
