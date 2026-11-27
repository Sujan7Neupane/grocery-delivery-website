import { connection, NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Product from "@/app/(backend)/models/product.models";

const LIMIT = 4;

export async function GET(req: NextRequest) {
  try {
    await connection();
    await dbConnect();

    const search = req.nextUrl.searchParams.get("search") || "";
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);

    const query = search
      ? {
          name: {
            $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
          },
        }
      : {};

    const products = await Product.find(query)
      .populate("category", "name")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * LIMIT)
      .limit(LIMIT + 1)
      .lean();

    return NextResponse.json({
      success: true,
      products: products.slice(0, LIMIT),
      hasMore: products.length > LIMIT,
    });
  } catch (error) {
    console.error("Fetch Products Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 },
    );
  }
}
