"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit2,
  FiTrash2,
  FiX,
  FiTag,
} from "react-icons/fi";
import Link from "next/link";
import Pagination from "@/components/common/Pagination";

type Category = {
  _id: string;
  name: string;
  type: "income" | "expense";
  icon?: string;
  description?: string;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showFilter, setShowFilter] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [paginatedCategories, setPaginatedCategories] = useState<Category[]>(
    [],
  );

  const [form, setForm] = useState({
    name: "",
    type: "expense" as "income" | "expense",
    description: "",
  });

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get("/categories");
      const data = response.data;

      setCategories(
        Array.isArray(data)
          ? data
          : data.categories || data.data?.categories || data.data || [],
      );
    } catch (error) {
      console.error("Failed to load categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Search and Filter
  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch = category.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType = filter === "all" || category.type === filter;

      return matchesSearch && matchesType;
    });
  }, [categories, search, filter]);

  // Open Edit Modal
  const openEditModal = (category: Category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      type: category.type,
      description: category.description || "",
    });

    setShowModal(true);
  };

  // Handle Create / Update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: form.name.trim(),
        type: form.type,
        description: form.description,
      };

      if (editingCategory) {
        const response = await api.put(
          `/categories/${editingCategory._id}`,
          payload,
        );

        const updated =
          response.data.category || response.data.data || response.data;

        setCategories((prev) =>
          prev.map((category) =>
            category._id === editingCategory._id ? updated : category,
          ),
        );

        toast.success("Category updated successfully");
      } else {
        const response = await api.post("/categories", payload);

        const created =
          response.data.category || response.data.data || response.data;

        setCategories((prev) => [...prev, created]);

        toast.success("Category created successfully");
      }

      closeModal();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);

      setCategories((prev) => prev.filter((category) => category._id !== id));

      toast.success("Category deleted successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete category");
    }
  };

  // Close Modal
  const closeModal = () => {
    setShowModal(false);
    setEditingCategory(null);

    setForm({
      name: "",
      type: "expense",
      description: "",
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your income and expense categories.
          </p>
        </div>

        <Link
          href="/categories/add"
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
        >
          <FiPlus size={18} />
          Add Category
        </Link>
      </div>

      {/* Category List */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {/* Search and Filter */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Search Input */}
              <div className="relative w-full sm:w-72">
                <FiSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />

                <input
                  type="text"
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {/* Filter Dropdown */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowFilter(!showFilter)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition ${
                    filter !== "all"
                      ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                  title="Filter categories"
                >
                  <FiFilter size={17} />
                  <span className="hidden sm:inline">Filter</span>
                </button>

                {showFilter && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowFilter(false)}
                    />

                    <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-1.5">
                      {[
                        { label: "All Categories", value: "all" },
                        { label: "Income", value: "income" },
                        { label: "Expense", value: "expense" },
                      ].map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => {
                            setFilter(item.value);
                            setShowFilter(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition ${
                            filter === item.value
                              ? "bg-indigo-50 text-indigo-600 font-medium"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            {item.label}

                            {filter === item.value && <span>✓</span>}
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Active Filter */}
            {filter !== "all" && (
              <span className="text-xs text-indigo-600 font-medium">
                Showing {filter} categories
              </span>
            )}
          </div>
        </div>

        {/* Categories Content */}
        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-8 h-8 border-[3px] border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />

            <p className="text-sm text-gray-400 mt-4">Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-5 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-4">
              <FiTag size={24} className="text-gray-400" />
            </div>

            <h3 className="text-base font-semibold text-gray-800">
              {categories.length === 0
                ? "No categories yet"
                : "No matching categories"}
            </h3>

            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              {categories.length === 0
                ? "Your categories will appear here once you create one."
                : "Try changing your search or filter to find categories."}
            </p>

            {categories.length === 0 && (
              <Link
                href="/categories/add"
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
              >
                <FiPlus size={16} />
                Add Category
              </Link>
            )}
          </div>
        ) : (
          /* Category Rows */
          <div className="divide-y divide-gray-100">
            {paginatedCategories.map((category) => (
              <div
                key={category._id}
                className="flex items-center justify-between gap-4 p-5 hover:bg-gray-50 transition"
              >
                {/* Category Information */}
                <div className="flex items-center gap-4 min-w-0">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {category.name}
                    </h3>

                    <p className="text-xs text-gray-400 mt-1 truncate">
                      {category.description || "No description"}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                      category.type === "income"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {category.type === "income" ? "Income" : "Expense"}
                  </span>

                  <button
                    type="button"
                    onClick={() => openEditModal(category)}
                    className="p-2 rounded-lg text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    title="Edit category"
                  >
                    <FiEdit2 size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category._id)}
                    className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
                    title="Delete category"
                  >
                    <FiTrash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredCategories.length > 0 && (
          <Pagination
            data={filteredCategories}
            onPaginate={setPaginatedCategories}
          />
        )}
      </div>

      {/* Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Edit Category
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Update your category information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Category Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none bg-gray-100 text-gray-500 text-sm cursor-not-allowed"
                />
              </div>

              {/* Category Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Type
                </label>

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as "income" | "expense",
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-indigo-500 text-sm bg-white"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe this category..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-indigo-500 text-sm resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting && (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  )}

                  {submitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
