import mongoose from "mongoose";
import Transaction from "@/models/Transaction";
import Category from "@/models/Category";
import { TransactionInput } from "@/types/transaction";

export const getTransactions = async (userId: string) => {
  return await Transaction.find({ userId })
    .populate("categoryId", "name type")
    .sort({ date: -1, createdAt: -1 });
};

export const getTransactionById = async (id: string, userId: string) => {
  return await Transaction.findOne({
    _id: id,
    userId,
  }).populate("categoryId", "name type");
};

export const createTransaction = async (
  userId: string,
  data: TransactionInput,
) => {
  // Validate category ownership and transaction type.
  const category = await Category.findOne({
    _id: data.categoryId,
    userId,
    type: data.type,
  });

  if (!category) {
    throw new Error("INVALID_CATEGORY");
  }

  const transaction = await Transaction.create({
    userId,
    title: data.title,
    amount: data.amount,
    type: data.type,
    categoryId: data.categoryId,
    date: new Date(`${data.date}T00:00:00.000Z`),
    paymentMethod: data.paymentMethod || undefined,
    description: data.description || "",
  });

  return await Transaction.findById(transaction._id).populate(
    "categoryId",
    "name type",
  );
};

export const updateTransaction = async (
  id: string,
  userId: string,
  data: Partial<TransactionInput>,
) => {
  const transaction = await Transaction.findOne({
    _id: id,
    userId,
  });

  if (!transaction) {
    return null;
  }

  const nextType = data.type ?? transaction.type;
  const nextCategoryId = data.categoryId ?? transaction.categoryId.toString();

  // Verify category belongs to this user and matches the type.
  const category = await Category.findOne({
    _id: nextCategoryId,
    userId,
    type: nextType,
  });

  if (!category) {
    throw new Error("INVALID_CATEGORY");
  }

  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.amount !== undefined) updateData.amount = data.amount;
  if (data.type !== undefined) updateData.type = data.type;
  if (data.categoryId !== undefined) {
    updateData.categoryId = data.categoryId;
  }

  if (data.date !== undefined) {
    updateData.date = new Date(`${data.date}T00:00:00.000Z`);
  }

  if (data.paymentMethod !== undefined) {
    updateData.paymentMethod = data.paymentMethod || undefined;
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  return await Transaction.findOneAndUpdate(
    { _id: id, userId },
    { $set: updateData },
    { new: true, runValidators: true },
  ).populate("categoryId", "name type");
};

export const deleteTransaction = async (id: string, userId: string) => {
  return await Transaction.findOneAndDelete({
    _id: id,
    userId,
  });
};
