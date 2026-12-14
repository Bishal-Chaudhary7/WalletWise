"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiCheckCircle,
  FiClock,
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

export default function SharedExpenseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(
    null,
  );
  const [expense, setExpense] = useState<SharedExpense | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const response = await api.get(`/shared-expenses/${id}`);
        setExpense(response.data.expense);
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Failed to load expense");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchExpense();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-gray-500">
        Loading shared expense...
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">Shared expense not found.</p>
        <Link
          href="/shared-expenses"
          className="mt-4 inline-block text-sm font-medium text-blue-600"
        >
          Back to Shared Expenses
        </Link>
      </div>
    );
  }

  const settled = expense.status === "settled";

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/shared-expenses"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <FiArrowLeft /> Back to Shared Expenses
        </Link>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {expense.title}
            </h1>
            <p className="mt-1 text-sm text-gray-500">Shared expense details</p>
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <FiDollarSign className="text-xl text-blue-600" />
            <p className="mt-3 text-sm text-gray-500">Total Amount</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Rs. {expense.totalAmount.toFixed(2)}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <FiUsers className="text-xl text-purple-600" />
            <p className="mt-3 text-sm text-gray-500">Participants</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {expense.participants.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <FiCalendar className="text-xl text-orange-600" />
            <p className="mt-3 text-sm text-gray-500">Expense Date</p>
            <h2 className="mt-1 text-lg font-bold text-gray-900">
              {new Date(expense.date).toLocaleDateString()}
            </h2>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              Participant Breakdown
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs text-gray-500">
                    <th className="pb-3 font-medium">Participant</th>
                    <th className="pb-3 font-medium">Share</th>
                    <th className="pb-3 font-medium">Paid</th>
                    <th className="pb-3 font-medium">Balance</th>
                  </tr>
                </thead>

                <tbody>
                  {expense.participants.map((participant, index) => {
                    const paid = participant.paidAmount || 0;
                    const balance = paid - participant.shareAmount;

                    return (
                      <tr
                        key={participant._id || index}
                        className="border-b border-gray-100"
                      >
                        <td className="py-4">
                          <p className="font-medium text-gray-900">
                            {participant.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {participant.email || "No email"}
                          </p>
                        </td>
                        <td className="py-4 text-gray-700">
                          Rs. {participant.shareAmount.toFixed(2)}
                        </td>
                        <td className="py-4 text-gray-700">
                          Rs. {paid.toFixed(2)}
                        </td>
                        <td
                          className={`py-4 font-medium ${balance >= 0 ? "text-green-600" : "text-red-600"}`}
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

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              Expense Information
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-500">Category</p>
                <p className="mt-1 font-medium text-gray-900">
                  {expense.category}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Paid By</p>
                <p className="mt-1 font-medium text-gray-900">
                  {expense.paidBy}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Split Type</p>
                <p className="mt-1 font-medium capitalize text-gray-900">
                  {expense.splitType}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Description</p>
                <p className="mt-1 text-gray-900">
                  {expense.description || "No description provided"}
                </p>
              </div>

              <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                {settled ? (
                  <FiCheckCircle className="text-green-600" />
                ) : (
                  <FiClock className="text-yellow-600" />
                )}
                <span className="font-medium text-gray-700">
                  {settled ? "All settled" : "Settlement pending"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
