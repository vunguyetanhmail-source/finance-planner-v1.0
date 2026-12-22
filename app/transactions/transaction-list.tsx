"use client";

import { useActionState, useState, useEffect } from "react";
import { toast } from "sonner";

import type {
  Category,
  TransactionType,
} from "@/generated/prisma/enums";

import { formatVND } from "@/lib/finance";
import { deleteTransaction } from "./actions";

import {
  TransactionForm,
  CATEGORY_LABELS,
} from "./transaction-form";

import { notifySavingsMilestones, } from "@/app/notifications/savings-milestone-notifier";

type TransactionRow = {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: Category;
  date: string;
};

export function TransactionList({
  transactions,
}: {
  transactions: TransactionRow[];
}) {
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [state, deleteAction, pending] =
    useActionState(deleteTransaction, {});

  useEffect(() => {
  if (!state.message) return;

  if (state.ok) {
    toast.success(state.message);
    void notifySavingsMilestones(); // xóa giao dịch
  } else {
    toast.error(state.message);
  }
}, [state]);

  return (
    <section className="rounded-xl border border-zinc-400/30 p-5">
      <h2 className="text-xl font-semibold">
        Danh sách giao dịch
      </h2>

      <p className="mt-2 text-sm opacity-70">
        {transactions.length} giao dịch
      </p>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`mt-3 ${
            state.ok ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
          }`}
        >
          {state.message}
        </p>
      )}

      {transactions.length === 0 ? (
        <p className="mt-4">Chưa có giao dịch.</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-400/20">
          {transactions.map((transaction) => (
            <li key={transaction.id} className="space-y-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {transaction.description}
                  </p>

                  <p className="text-sm opacity-70">
                    {CATEGORY_LABELS[transaction.category]}
                    {" · "}
                    {transaction.date.split("-").reverse().join("/")}
                  </p>
                </div>

                <span
                  className={
                    transaction.type === "INCOME"
                      ? "font-medium text-green-600 dark:text-green-400"
                      : "font-medium text-red-600 dark:text-red-400"
                  }
                >
                  {transaction.type === "INCOME" ? "+" : "-"}
                  {formatVND(transaction.amount)}
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingId(
                        editingId === transaction.id
                          ? null
                          : transaction.id
                      )
                    }
                    className="rounded-lg border px-3 py-1"
                  >
                    {editingId === transaction.id ? "Đóng" : "Sửa"}
                  </button>

                  <form
                    action={deleteAction}
                    onSubmit={(event) => {
                      if (
                        !window.confirm(
                          `Xóa giao dịch "${transaction.description}"?`
                        )
                      ) {
                        event.preventDefault();
                      }
                    }}
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={transaction.id}
                    />

                    <button
                      type="submit"
                      disabled={pending}
                      className="rounded-lg border border-red-600 dark:border-red-400 px-3 py-1 text-red-600 dark:text-red-400 disabled:opacity-50"
                    >
                      Xóa
                    </button>
                  </form>
                </div>
              </div>

              {editingId === transaction.id && (
                <TransactionForm
                  key={transaction.id}
                  transaction={{
                    id: transaction.id,
                    values: {
                      type: transaction.type,
                      amount: String(transaction.amount),
                      description: transaction.description,
                      category: transaction.category,
                      date: transaction.date,
                    },
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}