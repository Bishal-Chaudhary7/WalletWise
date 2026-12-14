export type CategoryType = "income" | "expense";

export interface Category {
  _id: string;
  userId: string;
  name: string;
  type: CategoryType;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryInput {
  name: string;
  type: CategoryType;
  description?: string;
}
