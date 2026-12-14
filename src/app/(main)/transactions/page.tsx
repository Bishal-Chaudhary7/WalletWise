"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiCalendar,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiCreditCard,
  FiEdit2,
  FiEye,
  FiFilter,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";

import api from "@/lib/axios";

type TransactionType = "income" | "expense";

interface Transaction {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  amount: number;
  type: TransactionType;
  category?:
    | string
    | {
        _id?: string;
        name?: string;
      };
  date: string;
  paymentMethod?: string;
  notes?: string;
  createdAt?: string;
}

const PAGE_SIZE = 8;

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

const getCategory = (category: Transaction["category"]) => {
  if (typeof category === "string") return category;
  return category?.name || "Uncategorized";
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

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch transactions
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

  // Categories from transactions
  const categories = useMemo(() => {
    return Array.from(
      new Set(transactions.map((item) => getCategory(item.category))),
    ).filter((category) => category !== "Uncategorized");
  }, [transactions]);

  // Search, filter and sort
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((item) => {
        return (
          item.title?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          getCategory(item.category).toLowerCase().includes(query) ||
          item.paymentMethod?.toLowerCase().includes(query)
        );
      });
    }

    if (typeFilter !== "all") {
      result = result.filter((item) => item.type === typeFilter);
    }

    if (categoryFilter !== "all") {
      result = result.filter(
        (item) => getCategory(item.category) === categoryFilter,
      );
    }

    if (dateFrom) {
      result = result.filter(
        (item) => new Date(item.date) >= new Date(`${dateFrom}T00:00:00`),
      );
    }

    if (dateTo) {
      result = result.filter(
        (item) => new Date(item.date) <= new Date(`${dateTo}T23:59:59.999`),
      );
    }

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

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / PAGE_SIZE);

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, categoryFilter, dateFrom, dateTo, sortBy]);

  // Delete transaction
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

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortBy("newest");
  };

  const hasFilters =
    search !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    dateFrom !== "" ||
    dateTo !== "";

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

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchTransactions}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <FiRefreshCw size={17} />
          </button>

          <button
            onClick={() => router.push("/transactions/add")}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <FiPlus size={19} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Transactions Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition ${
                showFilters || hasFilters
                  ? "border-blue-200 bg-blue-50 text-blue-600"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FiFilter size={17} />
              Filters
              <FiChevronDown
                className={`transition ${showFilters ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Quick Type Filters */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          {[
            { label: "All", value: "all" },
            { label: "Income", value: "income" },
            { label: "Expenses", value: "expense" },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setTypeFilter(filter.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                typeFilter === filter.value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {filter.label}
            </button>
          ))}

          <span className="ml-auto text-xs text-slate-400">
            {filteredTransactions.length} results
          </span>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {/* Category */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Category
              </label>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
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
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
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
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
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
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
            </div>

            {hasFilters && (
              <div className="sm:col-span-2 xl:col-span-4">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-600"
                >
                  <FiX size={16} />
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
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
                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm text-slate-400"
                  >
                    Loading transactions...
                  </td>
                </tr>
              ) : paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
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
                          onClick={() => router.push("/transactions/create")}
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
                paginatedTransactions.map((transaction) => {
                  const id = getId(transaction);
                  const isIncome = transaction.type === "income";

                  return (
                    <tr key={id} className="transition hover:bg-slate-50/80">
                      {/* Transaction */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              isIncome
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-red-50 text-red-500"
                            }`}
                          >
                            {isIncome ? (
                              <FiArrowDownLeft size={20} />
                            ) : (
                              <FiArrowUpRight size={20} />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {transaction.title}
                            </p>

                            <p className="mt-1 max-w-[180px] truncate text-xs text-slate-400">
                              {transaction.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {getCategory(transaction.category)}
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
            <div className="p-10 text-center text-sm text-slate-400">
              Loading transactions...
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
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      {isIncome ? (
                        <FiArrowDownLeft size={21} />
                      ) : (
                        <FiArrowUpRight size={21} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {transaction.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {getCategory(transaction.category)} ·{" "}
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

        {/* Pagination */}
        {!loading && filteredTransactions.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {(currentPage - 1) * PAGE_SIZE + 1}
                {" - "}
                {Math.min(currentPage * PAGE_SIZE, filteredTransactions.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {filteredTransactions.length}
              </span>{" "}
              transactions
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <FiChevronLeft size={18} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(
                  Math.max(0, currentPage - 2),
                  Math.min(totalPages, currentPage + 1),
                )
                .map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
