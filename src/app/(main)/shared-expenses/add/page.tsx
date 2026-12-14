"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiPlus,
  FiTrash2,
  FiUsers,
  FiDollarSign,
  FiSave,
  FiInfo,
} from "react-icons/fi";

type Participant = {
  name: string;
  email: string;
  shareAmount: string;
};

const initialParticipant = (): Participant => ({
  name: "",
  email: "",
  shareAmount: "",
});

const getLocalDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().split("T")[0];
};

const getEqualShares = (amount: number, count: number) => {
  if (count === 0) return [];

  const totalCents = Math.round(amount * 100);
  const baseShare = Math.floor(totalCents / count);
  const remainder = totalCents % count;

  return Array.from({ length: count }, (_, index) =>
    ((baseShare + (index < remainder ? 1 : 0)) / 100).toFixed(2),
  );
};

export default function CreateSharedExpensePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    totalAmount: "",
    category: "Food",
    paidBy: "",
    splitType: "equal",
    date: "",
  });

  const [participants, setParticipants] = useState<Participant[]>([
    initialParticipant(),
  ]);

  // Initialize today's date after mounting.
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      date: getLocalDate(),
    }));
  }, []);

  const totalAmount = Number(form.totalAmount) || 0;

  // Automatically distribute equal shares whenever the amount
  // or number of participants changes.
  useEffect(() => {
    if (form.splitType !== "equal") return;

    const shares = getEqualShares(totalAmount, participants.length);

    setParticipants((prev) =>
      prev.map((participant, index) => ({
        ...participant,
        shareAmount: shares[index],
      })),
    );
  }, [form.splitType, totalAmount, participants.length]);

  const totalSplit = useMemo(
    () =>
      participants.reduce(
        (sum, participant) => sum + (Number(participant.shareAmount) || 0),
        0,
      ),
    [participants],
  );

  const remaining = totalAmount - totalSplit;

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateParticipant = (
    index: number,
    field: keyof Participant,
    value: string,
  ) => {
    setParticipants((prev) =>
      prev.map((participant, i) =>
        i === index ? { ...participant, [field]: value } : participant,
      ),
    );
  };

  const addParticipant = () => {
    setParticipants((prev) => [...prev, initialParticipant()]);
  };

  const removeParticipant = (index: number) => {
    if (participants.length <= 1) {
      toast.error("At least one participant is required");
      return;
    }

    setParticipants((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateEqualShares = () => {
    if (totalAmount <= 0) {
      toast.error("Enter the total amount first");
      return;
    }

    const shares = getEqualShares(totalAmount, participants.length);

    setParticipants((prev) =>
      prev.map((participant, index) => ({
        ...participant,
        shareAmount: shares[index],
      })),
    );
  };

  const handleSplitTypeChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      splitType: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("Please enter an expense title");
      return;
    }

    if (!form.paidBy.trim()) {
      toast.error("Please enter who paid");
      return;
    }

    if (totalAmount <= 0 || !Number.isFinite(totalAmount)) {
      toast.error("Enter a valid total amount");
      return;
    }

    if (participants.length < 2) {
      toast.error("Add at least two participants");
      return;
    }

    if (participants.some((p) => !p.name.trim())) {
      toast.error("Please enter all participant names");
      return;
    }

    if (
      participants.some(
        (p) =>
          p.shareAmount.trim() === "" ||
          !Number.isFinite(Number(p.shareAmount)) ||
          Number(p.shareAmount) < 0,
      )
    ) {
      toast.error("Please enter valid participant shares");
      return;
    }

    if (Math.abs(remaining) > 0.01) {
      toast.error("Participant shares must equal the total amount");
      return;
    }

    try {
      setLoading(true);

      await api.post("/shared-expenses", {
        ...form,
        totalAmount,
        participants: participants.map((p) => ({
          ...p,
          shareAmount: Number(p.shareAmount),
        })),
      });

      toast.success("Shared expense created successfully");

      router.push("/shared-expenses");
      router.refresh();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to create shared expense",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className=" bg-gray-50 p-4 sm:p-6">
      <div className=" pb-6">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/shared-expenses"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
          >
            <FiArrowLeft />
            Back to Shared Expenses
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Create Shared Expense
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Add an expense and divide the cost among your participants.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Expense Information */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Expense Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the basic details of your shared expense.
              </p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Expense Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="e.g. Dinner at restaurant"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Total Amount <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-3 text-gray-400" />
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.totalAmount}
                      onChange={(e) =>
                        updateForm("totalAmount", e.target.value)
                      }
                      placeholder="0.00"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className={inputClass}
                  >
                    {[
                      "Food",
                      "Travel",
                      "Shopping",
                      "Transport",
                      "Entertainment",
                      "Accommodation",
                      "Other",
                    ].map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Paid By <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={form.paidBy}
                    onChange={(e) => updateForm("paidBy", e.target.value)}
                    placeholder="Who paid for this expense?"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Expense Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => updateForm("date", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Split Type</label>
                  <select
                    value={form.splitType}
                    onChange={(e) => handleSplitTypeChange(e.target.value)}
                    className={inputClass}
                  >
                    <option value="equal">Equal Split</option>
                    <option value="custom">Custom Split</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    placeholder="Add some details about this expense..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                  <FiUsers className="text-blue-600" />
                  Participants
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {participants.length}
                  </span>
                </h2>
              </div>

              <button
                type="button"
                onClick={addParticipant}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
              >
                <FiPlus />
                {/* Add */}
              </button>
            </div>

            <div className="space-y-4 p-6">
              {participants.map((participant, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 transition hover:border-gray-300"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                        {index + 1}
                      </div>

                      <h3 className="text-sm font-semibold text-gray-800">
                        Participant {index + 1}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeParticipant(index)}
                      disabled={participants.length <= 1}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Remove participant"
                    >
                      <FiTrash2 size={17} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-600">
                        Participant Name <span className="text-red-500">*</span>
                      </label>

                      <input
                        value={participant.name}
                        onChange={(e) =>
                          updateParticipant(index, "name", e.target.value)
                        }
                        placeholder="Full name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-600">
                        Email Address
                      </label>

                      <input
                        type="email"
                        value={participant.email}
                        onChange={(e) =>
                          updateParticipant(index, "email", e.target.value)
                        }
                        placeholder="email@example.com"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-600">
                        Share Amount (Rs.)
                      </label>

                      <div className="relative">
                        <FiDollarSign className="absolute left-3 top-3 text-gray-400" />

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          disabled={form.splitType === "equal"}
                          value={participant.shareAmount}
                          onChange={(e) =>
                            updateParticipant(
                              index,
                              "shareAmount",
                              e.target.value,
                            )
                          }
                          placeholder="0.00"
                          className={`${inputClass} pl-10 ${
                            form.splitType === "equal"
                              ? "cursor-not-allowed bg-gray-100 font-semibold text-blue-700"
                              : ""
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Split Summary */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-medium text-gray-500">
                    Total Expense
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    Rs. {totalAmount.toFixed(2)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-500">
                    Total Split
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    Rs. {totalSplit.toFixed(2)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-500">Remaining</p>

                  <p
                    className={`mt-1 text-xl font-bold ${
                      Math.abs(remaining) <= 0.01
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    Rs. {remaining.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </section>
          {/* Form Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              href="/shared-expenses"
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiSave />
              {loading ? "adding..." : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
