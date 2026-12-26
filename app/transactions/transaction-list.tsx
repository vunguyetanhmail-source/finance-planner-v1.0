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
    <section className="rounded-2xl bg-card p-5 text-card-foreground">
      <h2 className="text-xl font-semibold">
        Danh sách giao dịch
      </h2>

      <p role="status" className="mt-2 text-sm opacity-70">
        {transactions.length} giao dịch
      </p>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`mt-3 ${
            state.ok ? "text-status-success" : "text-status-error"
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
                <div className="min-w-0">
                  <p className="break-words font-medium">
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
                      ? "font-medium text-status-success"
                      : "font-medium text-status-error"
                  }
                >
                  <span className="sr-only">
                    {transaction.type === "INCOME" ? "Thu nhập: " : "Chi tiêu: "}
                  </span>
                  {transaction.type === "INCOME" ? "+" : "-"}
                  {formatVND(transaction.amount)}
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-expanded={editingId === transaction.id}
                    aria-label={editingId === transaction.id
                      ? `Đóng form sửa giao dịch ${transaction.description}`
                      : `Sửa giao dịch ${transaction.description}`}
                    onClick={() =>
                      setEditingId(
                        editingId === transaction.id
                          ? null
                          : transaction.id
                      )
                    }
                    className="rounded-lg border border-input px-3 py-1"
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
                      aria-label={`Xóa giao dịch ${transaction.description}`}
                      disabled={pending}
                      className="rounded-lg border border-status-error px-3 py-1 text-status-error disabled:opacity-50"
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