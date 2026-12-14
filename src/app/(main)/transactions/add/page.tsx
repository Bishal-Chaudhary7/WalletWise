"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiDollarSign,
  FiFileText,
  FiTag,
  FiX,
} from "react-icons/fi";
import toast from "react-hot-toast";

import api from "@/lib/axios";

interface Category {
  _id?: string;
  id?: string;
  name: string;
  type: "income" | "expense";
}

type TransactionType = "income" | "expense";

interface FormData {
  title: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
  date: string;
  paymentMethod: string;
  description: string;
}

const initialForm: FormData = {
  title: "",
  amount: "",
  type: "expense",
  categoryId: "",
  date: "",
  paymentMethod: "",
  description: "",
};

export default function CreateTransactionPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormData>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Set default date after mounting.
  // Avoids using the current time during Next.js prerendering.
  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      date: new Date().toISOString().split("T")[0],
    }));
  }, []);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);

        const response = await api.get("/categories");
        const result = response.data;

        const records = Array.isArray(result)
          ? result
          : Array.isArray(result?.categories)
            ? result.categories
            : Array.isArray(result?.data)
              ? result.data
              : Array.isArray(result?.data?.categories)
                ? result.data.categories
                : [];

        setCategories(records);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        toast.error("Unable to load categories.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Categories based on transaction type
  const filteredCategories = useMemo(() => {
    return categories.filter((category) => category.type === form.type);
  }, [categories, form.type]);

  // Handle form changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Change transaction type
  const handleTypeChange = (type: TransactionType) => {
    setForm((previous) => ({
      ...previous,
      type,
      categoryId: "",
    }));
  };

  // Submit transaction
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("Please enter a transaction title.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }

    if (!form.date) {
      toast.error("Please select a transaction date.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: form.title.trim(),
        amount: Number(form.amount),
        type: form.type,
        categoryId: form.categoryId,
        date: form.date,
        paymentMethod: form.paymentMethod,
        description: form.description.trim(),
      };

      const response = await api.post("/transactions", payload);

      toast.success(
        response.data?.message || "Transaction added successfully!",
      );

      router.push("/transactions");
      router.refresh();
    } catch (error: unknown) {
      console.error("Failed to create transaction:", error);

      const message =
        typeof error === "object" && error !== null && "response" in error
          ? (
              error as {
                response?: {
                  data?: {
                    message?: string;
                  };
                };
              }
            ).response?.data?.message
          : undefined;

      toast.error(message || "Failed to create transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <Link
          href="/transactions"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <FiArrowLeft size={17} />
          Back to Transactions
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Add Transaction
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Record a new income or expense transaction.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Transaction Type */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Transaction Type
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select whether this transaction is income or expense.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Expense */}
            <button
              type="button"
              onClick={() => handleTypeChange("expense")}
              className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                form.type === "expense"
                  ? "border-red-500 bg-red-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <FiArrowLeft size={22} />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-slate-800">Expense</p>
                <p className="mt-1 text-xs text-slate-500">Money going out</p>
              </div>

              {form.type === "expense" && (
                <FiCheck className="text-red-600" size={20} />
              )}
            </button>

            {/* Income */}
            <button
              type="button"
              onClick={() => handleTypeChange("income")}
              className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                form.type === "income"
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <FiDollarSign size={22} />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-slate-800">Income</p>
                <p className="mt-1 text-xs text-slate-500">Money coming in</p>
              </div>

              {form.type === "income" && (
                <FiCheck className="text-emerald-600" size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Basic Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Transaction Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the basic details of your transaction.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Transaction Title <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <FiFileText className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Monthly Salary, Grocery Shopping"
                  required
                  maxLength={100}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Amount (NPR) <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  Rs.
                </span>

                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <FiTag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  required
                  disabled={loadingCategories}
                  className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm outline-none transition focus:border-blue-500 focus:bg-white disabled:opacity-50"
                >
                  <option value="">
                    {loadingCategories
                      ? "Loading categories..."
                      : filteredCategories.length
                        ? "Select category"
                        : "No categories available"}
                  </option>

                  {filteredCategories.map((category) => (
                    <option
                      key={category._id || category.id}
                      value={category._id || category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {!loadingCategories && filteredCategories.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  Please create a {form.type} category first.
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Transaction Date <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Payment Method
              </label>

              <select
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              >
                <option value="">Select payment method</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="eSewa">eSewa</option>
                <option value="Khalti">Khalti</option>
                <option value="Card">Debit/Credit Card</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add additional information about this transaction..."
                rows={4}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {form.description.length}/500
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => router.push("/transactions")}
            disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <FiX size={17} />
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || loadingCategories}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiCheck size={18} />
            {submitting ? "Saving Transaction..." : "Save Transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}
