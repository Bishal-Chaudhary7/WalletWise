import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import {
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "@/services/categoryService";

type Params = {
  params: Promise<{ id: string }>;
};

// GET SINGLE CATEGORY
export async function GET(request: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid category ID" },
        { status: 400 },
      );
    }

    const category = await getCategoryById(id, user.userId);

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("GET category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch category" },
      { status: 500 },
    );
  }
}

// UPDATE CATEGORY
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid category ID" },
        { status: 400 },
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

    // Validate type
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

    // Prepare updated data
    const categoryData = {
      name: name.trim(),
      type,
      description: description?.trim() || "",
    };

    const category = await updateCategory(id, user.userId, categoryData);

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      category,
    });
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

    console.error("PUT category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update category" },
      { status: 500 },
    );
  }
}

// DELETE CATEGORY
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid category ID" },
        { status: 400 },
      );
    }

    const category = await deleteCategory(id, user.userId);

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("DELETE category error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete category" },
      { status: 500 },
    );
  }
}
