"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiTag,
  FiTrendingUp,
  FiTrendingDown,
  FiSave,
} from "react-icons/fi";

export default function CreateCategoryPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "expense" as "income" | "expense",
    description: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter a category name");
      return;
    }

    try {
      setLoading(true);

      await api.post("/categories", {
        name: form.name.trim(),
        type: form.type,
        description: form.description.trim(),
      });

      toast.success("Category created successfully");
      setForm({
        name: "",
        type: "expense",
        description: "",
      });
      router.push("/categories");
      router.refresh();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/categories"
          className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 transition"
        >
          <FiArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Category</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create a new income or expense category.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Food, Salary, Shopping"
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          {/* Category Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Category Type <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    type: "income",
                  }))
                }
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                  form.type === "income"
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center">
                  <FiTrendingUp className="text-green-600" size={21} />
                </div>

                <div className="text-left">
                  <p className="font-semibold text-gray-800">Income</p>
                  <p className="text-xs text-gray-500">Money you receive</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    type: "expense",
                  }))
                }
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                  form.type === "expense"
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center">
                  <FiTrendingDown className="text-red-600" size={21} />
                </div>

                <div className="text-left">
                  <p className="font-semibold text-gray-800">Expense</p>
                  <p className="text-xs text-gray-500">Money you spend</p>
                </div>
              </button>
            </div>
          </div>
          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
              <span className="text-gray-400 font-normal"> (Optional)</span>
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Write a short description about this category..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-indigo-500 transition resize-none"
            />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-gray-100">
            <Link
              href="/categories"
              className="px-5 py-3 text-center rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              <FiSave size={17} />
              {loading ? "adding..." : "Add Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
