import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { auth } from "@/auth";
import { Category } from "../../../../../models/category.models";
import { Product } from "../../../../../models/product.models";
import { uploadOnCloudinary } from "../../../../../../../lib/cloudinary";

interface Props {
  params: Promise<{ productId: string }>;
}

export async function PATCH(req: NextRequest, { params }: Props) {
  try {
    const session = await auth();

    if (!session || session?.user?.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 },
      );
    }

    const { productId } = await params;

    await dbConnect();

    const formData = await req.formData();

    const name = formData.get("name") as string | null;
    const category = formData.get("category") as string | null;
    const unit = formData.get("unit") as string | null;
    const price = formData.get("price") as string | null;
    const image = formData.get("image") as Blob | null | string;

    if (!name || !category || !unit || !price || !image) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 },
      );
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 },
      );
    }

    let imageUrl: string;

    if (typeof image === "string") {
      imageUrl = image;
    } else {
      const uploaded = await uploadOnCloudinary(image as File);

      if (!uploaded) {
        return NextResponse.json(
          { success: false, message: "Image upload failed" },
          { status: 500 },
        );
      }
      imageUrl = uploaded;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        name: name.trim(),
        category,
        price: Number(price),
        unit,
        image: imageUrl,
      },
      { new: true, runValidators: true },
    ).populate("category", "name");

    if (!updatedProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Product updated successfully",
        product: updatedProduct,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Product Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Props) {
  try {
    const session = await auth();

    if (!session || session?.user?.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 },
      );
    }

    const { productId } = await params;

    await dbConnect();

    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Product deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete Product Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete product" },
      { status: 500 },
    );
  }
}
