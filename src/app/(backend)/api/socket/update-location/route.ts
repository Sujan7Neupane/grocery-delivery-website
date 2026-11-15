import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { User } from "../../../models/user.models";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { userId, location } = await request.json();

    if (!userId || !location) {
      return NextResponse.json(
        { message: "Missing userId or location" },
        { status: 404 },
      );
    }

    const user = await User.findByIdAndUpdate(userId, { location });

    // console.log(user);

    if (!user) {
      return NextResponse.json({ message: "User not found!" }, { status: 404 });
    }

    return NextResponse.json({ message: "Location updated" });
  } catch (error) {
    console.error("Error updating location:", error);

    return NextResponse.json(
      { message: "Something went wrong while updating location." },
      { status: 500 },
    );
  }
}
