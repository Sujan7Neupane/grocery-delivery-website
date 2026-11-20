import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { ChatMessage } from "../../../models/chatMessage.models";
import { Order } from "../../../models/order.models";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { senderId, text, roomId, time } = await request.json();

    const room = await Order.findById(roomId);
    if (!room) {
      return NextResponse.json(
        {
          message: "Room not found",
        },
        { status: 400 },
      );
    }

    const chatMessage = await ChatMessage.create({
      senderId,
      text,
      roomId,
      time,
    });

    return NextResponse.json(chatMessage, { status: 201 });
  } catch (error: any) {
    console.error("Errr while saving room:", error);

    console.log(error.message);

    return NextResponse.json({ error: "Failed to save room" }, { status: 500 });
  }
}
