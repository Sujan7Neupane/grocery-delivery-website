import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { User } from "../../../models/user.models";
import mongoose from "mongoose";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { userId, socketId } = await request.json();

    if (!userId || !socketId) {
      return NextResponse.json(
        { message: "User ID and socket ID are required." },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 },
      );
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        socketId,
        isOnline: true,
      },
      { returnDocument: "after" },
    );

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "User socket connected successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Socket connection error:", error);

    return NextResponse.json(
      { message: "Something went wrong while connecting the socket." },
      { status: 500 },
    );
  }
}
