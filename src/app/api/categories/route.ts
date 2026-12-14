import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { createCategory, getCategories } from "@/services/categoryService";
import { CategoryInput } from "@/types/category";

// GET ALL CATEGORIES
export async function GET() {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const categories = await getCategories(user.userId);

    return NextResponse.json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("GET categories error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch categories" },
      { status: 500 },
    );
  }
}

// ADD CATEGORY
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { name, type, description } = body;

    // Validate name
    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Category name is required" },
        { status: 400 },
      );
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
      return NextResponse.json(
        {
          success: false,
          message: "Category name must be between 2 and 50 characters",
        },
        { status: 400 },
      );
    }

    // Validate category type
    if (type !== "income" && type !== "expense") {
      return NextResponse.json(
        {
          success: false,
          message: "Category type must be income or expense",
        },
        { status: 400 },
      );
    }

    // Validate description
    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 200)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Description must be text and cannot exceed 200 characters",
        },
        { status: 400 },
      );
    }

    // Prepare category data
    const categoryData: CategoryInput = {
      name: name.trim(),
      type,
      description: description?.trim() || "",
    };

    const category = await createCategory(user.userId, categoryData);

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully",
        category,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This category already exists",
        },
        { status: 409 },
      );
    }

    console.error("POST category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create category" },
      { status: 500 },
    );
  }
}
