"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCreditCard,
  FiEdit2,
  FiEye,
  FiFilter,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";

import api from "@/lib/axios";
import Pagination from "@/components/common/Pagination";

type TransactionType = "income" | "expense";

interface Transaction {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  amount: number;
  type: TransactionType;
  categoryId?:
    | string
    | {
        _id?: string;
        name?: string;
        type?: TransactionType;
      };
  date: string;
  paymentMethod?: string;
  notes?: string;
  createdAt?: string;
}

const currency = (amount: number) =>
  new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getId = (transaction: Transaction) =>
  transaction._id || transaction.id || "";

const getCategory = (categoryId: Transaction["categoryId"]) => {
  if (typeof categoryId === "string") return categoryId;

  return categoryId?.name || "Uncategorized";
};

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    return response?.data?.message || "Something went wrong.";
  }

  return "Something went wrong. Please try again.";
};

export default function TransactionsPage() {
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [paginatedTransactions, setPaginatedTransactions] = useState<
    Transaction[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch Transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const response = await api.get("/transactions");
      const result = response.data;

      const records = Array.isArray(result)
        ? result
        : Array.isArray(result?.transactions)
          ? result.transactions
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.data?.transactions)
              ? result.data.transactions
              : [];

      setTransactions(records);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Get Categories from Transactions
  const categories = useMemo(() => {
    return Array.from(
      new Set(transactions.map((item) => getCategory(item.categoryId))),
    ).filter((category) => category !== "Uncategorized");
  }, [transactions]);

  // Search, Filter and Sort
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Search
    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((item) => {
        return (
          item.title?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          getCategory(item.categoryId).toLowerCase().includes(query) ||
          item.paymentMethod?.toLowerCase().includes(query)
        );
      });
    }

    // Transaction Type
    if (typeFilter !== "all") {
      result = result.filter((item) => item.type === typeFilter);
    }

    // Category
    if (categoryFilter !== "all") {
      result = result.filter(
        (item) => getCategory(item.categoryId) === categoryFilter,
      );
    }

    // From Date
    if (dateFrom) {
      result = result.filter(
        (item) => new Date(item.date) >= new Date(`${dateFrom}T00:00:00`),
      );
    }

    // To Date
    if (dateTo) {
      result = result.filter(
        (item) => new Date(item.date) <= new Date(`${dateTo}T23:59:59.999`),
      );
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.date).getTime() - new Date(b.date).getTime();

        case "highest":
          return Number(b.amount) - Number(a.amount);

        case "lowest":
          return Number(a.amount) - Number(b.amount);

        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return result;
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  // Clear Filters
  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortBy("newest");
  };

  // Filter Button Toggle
  const handleFilterToggle = () => {
    if (showFilters) {
      clearFilters();
    }

    setShowFilters((prev) => !prev);
  };

  // Check Active Filters
  const hasFilters =
    search !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    dateFrom !== "" ||
    dateTo !== "" ||
    sortBy !== "newest";

  // Delete Transaction
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/transactions/${id}`);

      setTransactions((previous) =>
        previous.filter((item) => getId(item) !== id),
      );

      toast.success("Transaction deleted successfully.");
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage your financial activities.
          </p>
        </div>

        <button
          onClick={() => router.push("/transactions/add")}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <FiPlus size={19} />
          Add Transaction
        </button>
      </div>

      {/* Transactions Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filter Header */}
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {/* Search Input */}
              <div className="relative w-full sm:w-72">
                <FiSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />

                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="button"
                onClick={handleFilterToggle}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  showFilters || hasFilters
                    ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
                title="Filter transactions"
              >
                <FiFilter size={17} />
                <span className="hidden sm:inline">Filter</span>
              </button>
            </div>

            {/* Single Clear Filters Button */}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
              >
                <FiX size={15} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {/* Transaction Type */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Transaction Type
              </label>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Category
              </label>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* From Date */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                From Date
              </label>

              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* To Date */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                To Date
              </label>

              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Sort */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Sort By
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
            </div>
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  S.N
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Transaction
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payment Method
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Amount
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16">
                    <div className="flex items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600" />
                    </div>
                  </td>
                </tr>
              ) : paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <FiCreditCard size={25} />
                      </div>

                      <p className="font-semibold text-slate-700">
                        No transactions found
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your filters or add a new transaction.
                      </p>

                      {!hasFilters && (
                        <button
                          onClick={() => router.push("/transactions/add")}
                          className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          <FiPlus />
                          Add Transaction
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((transaction, index) => {
                  const id = getId(transaction);
                  const isIncome = transaction.type === "income";

                  return (
                    <tr key={id} className="transition hover:bg-slate-50/80">
                      {/* Serial Number */}
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {index + 1}
                      </td>

                      {/* Transaction */}
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {transaction.title}
                          </p>

                          <p className="mt-1 max-w-[180px] truncate text-xs text-slate-400">
                            {transaction.description || "No description"}
                          </p>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {getCategory(transaction.categoryId)}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                        {formatDate(transaction.date)}
                      </td>

                      {/* Payment Method */}
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {transaction.paymentMethod || "—"}
                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-6 py-4">
                        <p
                          className={`text-sm font-bold ${
                            isIncome ? "text-emerald-600" : "text-red-500"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {currency(Number(transaction.amount))}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {isIncome ? "Income" : "Expense"}
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="View transaction"
                            onClick={() => router.push(`/transactions/${id}`)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <FiEye size={17} />
                          </button>

                          <button
                            title="Edit transaction"
                            onClick={() => router.push(`/transactions/${id}`)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600"
                          >
                            <FiEdit2 size={17} />
                          </button>

                          <button
                            title="Delete transaction"
                            disabled={deletingId === id}
                            onClick={() => handleDelete(id)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                          >
                            <FiTrash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Transaction Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600" />
            </div>
          ) : paginatedTransactions.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No transactions found.
            </div>
          ) : (
            paginatedTransactions.map((transaction) => {
              const id = getId(transaction);
              const isIncome = transaction.type === "income";

              return (
                <div key={id} className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {transaction.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {getCategory(transaction.categoryId)} ·{" "}
                        {formatDate(transaction.date)}
                      </p>
                    </div>

                    <p
                      className={`whitespace-nowrap text-sm font-bold ${
                        isIncome ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {currency(Number(transaction.amount))}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {transaction.paymentMethod || "No payment method"}
                    </span>

                    <div className="flex gap-1">
                      <button
                        onClick={() => router.push(`/transactions/${id}`)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        aria-label="View transaction"
                      >
                        <FiEye size={17} />
                      </button>

                      <button
                        onClick={() => router.push(`/transactions/${id}`)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                        aria-label="Edit transaction"
                      >
                        <FiEdit2 size={17} />
                      </button>

                      <button
                        disabled={deletingId === id}
                        onClick={() => handleDelete(id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                        aria-label="Delete transaction"
                      >
                        <FiTrash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!loading && filteredTransactions.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-4">
            <Pagination
              data={filteredTransactions}
              onPaginate={setPaginatedTransactions}
            />
          </div>
        )}
      </div>
    </div>
  );
}
