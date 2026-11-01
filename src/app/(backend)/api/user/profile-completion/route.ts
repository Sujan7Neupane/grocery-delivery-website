import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { auth } from "../../../../../auth";
import { User } from "../../../models/user.models";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const { role, mobileNum } = await request.json();
    const allowedRoles = ["USER", "DELIVERYGUY"];

    if (role && !allowedRoles.includes(role)) {
      return NextResponse.json({ message: "Invalid role!" }, { status: 400 });
    }

    const user = await User.findById(session?.user?.id);
    if (!user) {
      return NextResponse.json({ message: "User not found!" }, { status: 404 });
    }

    user.role = role || user.role;
    user.mobileNum = mobileNum || user.mobileNum;
    await user.save();

    return NextResponse.json(
      {
        message: "Profile completed successfully!",
        user,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Profile completion error:", error);

    return NextResponse.json(
      { message: "Internal server error!" },
      { status: 500 },
    );
  }
}
