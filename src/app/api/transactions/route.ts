import { getAuthUser } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import {
    createTransaction,
    getTransactions,
} from "@/services/transactionService";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const transactions = await getTransactions(user.userId);

    return NextResponse.json(
      {
        message: "Transactions fetched successfully",
        transactions,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET transactions error:", error);

    return NextResponse.json(
      { message: "Failed to fetch transactions" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      title,
      amount,
      type,
      categoryId,
      date,
      paymentMethod,
      description,
    } = body;

    // Required field validation
    if (!title || !amount || !type || !categoryId || !date) {
      return NextResponse.json(
        { message: "Please provide all required fields" },
        { status: 400 },
      );
    }

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { message: "Transaction title is required" },
        { status: 400 },
      );
    }

    // Validate amount
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { message: "Please provide a valid amount" },
        { status: 400 },
      );
    }

    // Validate transaction type
    if (!["income", "expense"].includes(type)) {
      return NextResponse.json(
        { message: "Invalid transaction type" },
        { status: 400 },
      );
    }

    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return NextResponse.json(
        { message: "Invalid category ID" },
        { status: 400 },
      );
    }

    // Validate date
    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(`${date}T00:00:00.000Z`))
    ) {
      return NextResponse.json(
        { message: "Invalid transaction date" },
        { status: 400 },
      );
    }

    // Validate payment method
    const allowedPaymentMethods = [
      "",
      "Cash",
      "Bank Transfer",
      "eSewa",
      "Khalti",
      "Card",
      "Other",
    ];

    if (
      paymentMethod !== undefined &&
      !allowedPaymentMethods.includes(paymentMethod)
    ) {
      return NextResponse.json(
        { message: "Invalid payment method" },
        { status: 400 },
      );
    }

    // Validate description
    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 500)
    ) {
      return NextResponse.json(
        { message: "Description cannot exceed 500 characters" },
        { status: 400 },
      );
    }

    const transaction = await createTransaction(user.userId, {
      title: title.trim(),
      amount,
      type,
      categoryId,
      date,
      paymentMethod: paymentMethod || "",
      description: description?.trim() || "",
    });

    return NextResponse.json(
      {
        message: "Transaction created successfully",
        transaction,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST transaction error:", error);

    if (error instanceof Error && error.message === "INVALID_CATEGORY") {
      return NextResponse.json(
        { message: "Invalid category or category type mismatch" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "Failed to create transaction" },
      { status: 500 },
    );
  }
}
