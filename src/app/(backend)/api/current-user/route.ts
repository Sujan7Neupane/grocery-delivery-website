import { connection, NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { User } from "../../models/user.models";

export async function GET(req: NextRequest) {
  try {
    await connection();
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email }).select(
      "-password",
    );
    if (!user) {
      return NextResponse.json({ message: "User not found!" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching current user:", error);

    return NextResponse.json(
      { message: "Internal server error!" },
      { status: 500 },
    );
  }
}
