import Category from "@/models/Category";
import { CategoryInput } from "@/types/category";

export const getCategories = async (userId: string) => {
  return await Category.find({ userId }).sort({ createdAt: -1 });
};

export const getCategoryById = async (categoryId: string, userId: string) => {
  return await Category.findOne({
    _id: categoryId,
    userId,
  });
};

export const createCategory = async (userId: string, data: CategoryInput) => {
  return await Category.create({
    ...data,
    userId,
  });
};

export const updateCategory = async (
  categoryId: string,
  userId: string,
  data: Partial<CategoryInput>,
) => {
  return await Category.findOneAndUpdate(
    {
      _id: categoryId,
      userId,
    },
    {
      $set: data,
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

export const deleteCategory = async (categoryId: string, userId: string) => {
  return await Category.findOneAndDelete({
    _id: categoryId,
    userId,
  });
};
