export type TransactionType = "income" | "expense";

export type PaymentMethod =
  | "Cash"
  | "Bank Transfer"
  | "eSewa"
  | "Khalti"
  | "Card"
  | "Other";

export interface TransactionInput {
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  paymentMethod?: PaymentMethod | "";
  description?: string;
}

export interface TransactionDocument {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: Date;
  paymentMethod?: PaymentMethod;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
