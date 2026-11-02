import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "../../../../../lib/dbConnect";
import { auth } from "../../../../../auth";
import { Category } from "../../../../../app/(backend)/models/category.models";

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

    const { name } = await request.json();
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { message: "Category name is required." },
        { status: 400 },
      );
    }

    const existingCategory = await Category.findOne({
      name: name.trim(),
    });
    if (existingCategory) {
      return NextResponse.json(
        { message: "Category already exists." },
        { status: 409 },
      );
    }

    const category = await Category.create({
      name: name.trim(),
    });

    return NextResponse.json(
      {
        message: "Category created successfully.",
        category,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Category creation error:", error);

    return NextResponse.json(
      { message: "Something went wrong while creating the category." },
      { status: 500 },
    );
  }
}
