import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Product from "@/app/(backend)/models/product.models";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const search = req.nextUrl.searchParams.get("search") || "";

    const products = await Product.find({
      name: { $regex: search, $options: "i" },
    });

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to search products" },
      { status: 500 },
    );
  }
}
