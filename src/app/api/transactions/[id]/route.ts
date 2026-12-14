import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import {
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from "@/services/transactionService";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

const allowedTypes = ["income", "expense"];

const allowedPaymentMethods = [
  "",
  "Cash",
  "Bank Transfer",
  "eSewa",
  "Khalti",
  "Card",
  "Other",
];

// GET Single Transaction
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid transaction ID" },
        { status: 400 },
      );
    }

    const transaction = await getTransactionById(id, user.userId);

    if (!transaction) {
      return NextResponse.json(
        { message: "Transaction not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Transaction fetched successfully",
        transaction,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET transaction error:", error);

    return NextResponse.json(
      { message: "Failed to fetch transaction" },
      { status: 500 },
    );
  }
}

// UPDATE Transaction
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid transaction ID" },
        { status: 400 },
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 },
      );
    }

    const updateData: Record<string, unknown> = {};

    // Validate title
    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { message: "Title is required" },
          { status: 400 },
        );
      }

      updateData.title = body.title.trim();
    }

    // Validate amount
    if (body.amount !== undefined) {
      const amount = Number(body.amount);

      if (!Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json(
          { message: "Amount must be a valid number greater than 0" },
          { status: 400 },
        );
      }

      updateData.amount = amount;
    }

    // Validate transaction type
    if (body.type !== undefined) {
      if (!allowedTypes.includes(body.type)) {
        return NextResponse.json(
          { message: "Type must be income or expense" },
          { status: 400 },
        );
      }

      updateData.type = body.type;
    }

    // Validate category ID
    if (body.categoryId !== undefined) {
      if (
        typeof body.categoryId !== "string" ||
        !mongoose.Types.ObjectId.isValid(body.categoryId)
      ) {
        return NextResponse.json(
          { message: "Invalid category ID" },
          { status: 400 },
        );
      }

      updateData.categoryId = body.categoryId;
    }

    // Validate date
    if (body.date !== undefined) {
      if (
        typeof body.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
        Number.isNaN(Date.parse(body.date))
      ) {
        return NextResponse.json(
          { message: "Invalid transaction date" },
          { status: 400 },
        );
      }

      updateData.date = body.date;
    }

    // Validate payment method
    if (body.paymentMethod !== undefined) {
      if (
        typeof body.paymentMethod !== "string" ||
        !allowedPaymentMethods.includes(body.paymentMethod)
      ) {
        return NextResponse.json(
          { message: "Invalid payment method" },
          { status: 400 },
        );
      }

      updateData.paymentMethod = body.paymentMethod;
    }

    // Validate description
    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        body.description.length > 500
      ) {
        return NextResponse.json(
          { message: "Description must be a string of 500 characters or less" },
          { status: 400 },
        );
      }

      updateData.description = body.description.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { message: "No valid fields provided for update" },
        { status: 400 },
      );
    }

    const transaction = await updateTransaction(id, user.userId, updateData);

    if (!transaction) {
      return NextResponse.json(
        { message: "Transaction not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Transaction updated successfully",
        transaction,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("PUT transaction error:", error);

    if (error instanceof Error && error.message === "INVALID_CATEGORY") {
      return NextResponse.json(
        {
          message: "Invalid category or category type mismatch",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "Failed to update transaction" },
      { status: 500 },
    );
  }
}

// DELETE Transaction
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid transaction ID" },
        { status: 400 },
      );
    }

    const transaction = await deleteTransaction(id, user.userId);

    if (!transaction) {
      return NextResponse.json(
        { message: "Transaction not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Transaction deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE transaction error:", error);

    return NextResponse.json(
      { message: "Failed to delete transaction" },
      { status: 500 },
    );
  }
}
