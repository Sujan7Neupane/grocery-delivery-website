import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { dbConnect } from "../../../../../lib/dbConnect";
import { uploadOnCloudinary } from "../../../../../lib/cloudinary";
import { Product } from "../../../models/product.models";
import { Category } from "../../../models/category.models";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "You do not have permission to perform this action." },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const unit = formData.get("unit") as string;
    const price = Number(formData.get("price"));
    const image = formData.get("image") as Blob | null;

    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
      return NextResponse.json(
        { message: "Category not found." },
        { status: 404 },
      );
    }

    let imageUrl;
    if (image) {
      imageUrl = await uploadOnCloudinary(image);
    }

    const product = await Product.create({
      name,
      category,
      unit,
      image: imageUrl,
      price,
    });

    return NextResponse.json(
      {
        message: "Product created successfully.",
        product,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error adding product:", error);

    return NextResponse.json(
      { message: "Something went wrong while adding the product." },
      { status: 500 },
    );
  }
}
