import { connection, NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { Product } from "../../../models/product.models";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session || session?.user?.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 },
      );
    }

    await connection();
    await dbConnect();

    const products = await Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        products,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Products Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 },
    );
  }
}
