
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiCheckCircle,
  FiClock,
  FiX,
  FiLoader,
} from "react-icons/fi";

type Participant = {
  _id?: string;
  name: string;
  email?: string;
  shareAmount: number;
  paidAmount?: number;
};

type SharedExpense = {
  _id: string;
  title: string;
  description?: string;
  totalAmount: number;
  category: string;
  paidBy: string;
  splitType: string;
  date: string;
  status: "pending" | "settled";
  participants: Participant[];
};

type Props = {
  expenseId: string | null;
  onClose: () => void;
};

export default function SharedExpenseDetailsModal({
  expenseId,
  onClose,
}: Props) {
  const [expense, setExpense] = useState<SharedExpense | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!expenseId) {
      setExpense(null);
      return;
    }

    const fetchExpense = async () => {
      try {
        setLoading(true);
        setExpense(null);

        const response = await api.get(`/shared-expenses/${expenseId}`);
        setExpense(response.data.expense);
      } catch (error: any) {
        toast.error(
          error?.response?.data?.message || "Failed to load expense",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchExpense();
  }, [expenseId]);

  useEffect(() => {
    if (!expenseId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [expenseId, onClose]);

  if (!expenseId) return null;

  const settled = expense?.status === "settled";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Expense Details
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              View shared expense information and participant breakdown.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <FiX size={21} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-72 items-center justify-center gap-3">
            <FiLoader className="animate-spin text-xl text-blue-600" />
            <p className="text-sm text-gray-500">
              Loading expense details...
            </p>
          </div>
        )}

        {/* Not found */}
        {!loading && !expense && (
          <div className="p-10 text-center">
            <p className="text-sm text-gray-500">
              Expense details could not be loaded.
            </p>
          </div>
        )}

        {/* Content */}
        {!loading && expense && (
          <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {expense.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {expense.description || "No description provided"}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  settled
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {settled ? "Settled" : "Pending"}
              </span>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 p-5">
                <FiDollarSign className="text-xl text-blue-600" />
                <p className="mt-3 text-sm text-gray-500">
                  Total Amount
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Rs. {expense.totalAmount.toFixed(2)}
                </h2>
              </div>

              <div className="rounded-xl border border-gray-200 p-5">
                <FiUsers className="text-xl text-purple-600" />
                <p className="mt-3 text-sm text-gray-500">
                  Participants
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {expense.participants.length}
                </h2>
              </div>

              <div className="rounded-xl border border-gray-200 p-5">
                <FiCalendar className="text-xl text-orange-600" />
                <p className="mt-3 text-sm text-gray-500">
                  Expense Date
                </p>
                <h2 className="mt-1 text-lg font-bold text-gray-900">
                  {new Date(expense.date).toLocaleDateString()}
                </h2>
              </div>
            </div>

            {/* Participants */}
            <section>
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                Participant Breakdown
              </h3>

              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50">
                    <tr className="text-xs text-gray-500">
                      <th className="px-4 py-3 font-medium">Participant</th>
                      <th className="px-4 py-3 font-medium">Share</th>
                      <th className="px-4 py-3 font-medium">Paid</th>
                      <th className="px-4 py-3 font-medium">Balance</th>
                    </tr>
                  </thead>

                  <tbody>
                    {expense.participants.map((participant, index) => {
                      const paid = participant.paidAmount || 0;
                      const balance = paid - participant.shareAmount;

                      return (
                        <tr
                          key={participant._id || index}
                          className="border-t border-gray-100"
                        >
                          <td className="px-4 py-4">
                            <p className="font-medium text-gray-900">
                              {participant.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {participant.email || "No email"}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-gray-700">
                            Rs. {participant.shareAmount.toFixed(2)}
                          </td>

                          <td className="px-4 py-4 text-gray-700">
                            Rs. {paid.toFixed(2)}
                          </td>

                          <td
                            className={`px-4 py-4 font-medium ${
                              balance >= 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {balance >= 0 ? "+" : "-"}Rs.{" "}
                            {Math.abs(balance).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Expense Information */}
            <section className="rounded-xl bg-gray-50 p-5">
              <h3 className="mb-4 text-sm font-semibold text-gray-900">
                Expense Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {expense.category}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Paid By</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {expense.paidBy}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Split Type</p>
                  <p className="mt-1 text-sm font-medium capitalize text-gray-900">
                    {expense.splitType}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Settlement Status</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-gray-900">
                    {settled ? (
                      <FiCheckCircle className="text-green-600" />
                    ) : (
                      <FiClock className="text-yellow-600" />
                    )}
                    {settled ? "All settled" : "Settlement pending"}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
