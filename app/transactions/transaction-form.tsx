"use client";

import { useActionState, useId, useEffect } from "react";
import { toast } from "sonner";

import { Category } from "@/generated/prisma/enums";
import type { FormState } from "@/lib/validation";
import { notifySavingsMilestones, } from "@/app/notifications/savings-milestone-notifier";

import {
  createTransaction,
  updateTransaction,
} from "./actions";

export const CATEGORY_LABELS: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  ENTERTAINMENT: "Giải trí",
  SHOPPING: "Mua sắm",
  BILLS: "Hóa đơn",
  SALARY: "Lương",
  INVESTMENT: "Đầu tư",
  OTHER: "Khác",
};

type Props = {
  transaction?: {
    id: string;
    values: NonNullable<FormState["values"]>;
  };
};

function FieldError({
  id,
  messages,
}: {
  id: string;
  messages?: string[];
}) {
  if (!messages?.length) return null;

  return (
    <p id={id} role="alert" className="text-sm text-red-600">
      {messages[0]}
    </p>
  );
}

export function TransactionForm({ transaction }: Props) {
  const editing = Boolean(transaction);

  const [state, formAction, pending] = useActionState(
    editing ? updateTransaction : createTransaction,
    {},
  );

  useEffect(() => {
  if (state.message) {
    if (state.ok) {
      toast.success(state.message);
      void notifySavingsMilestones(); // thêm và sửa giao dịch
    } else {
      toast.error(state.message);
    }
  } else if (state.errors) {
    toast.error("Vui lòng kiểm tra dữ liệu đã nhập.");
  }
}, [state]);

  const prefix = useId();

  const values = state.values ?? transaction?.values ?? {};
  const errors = state.errors ?? {};

  const inputClass =
    "w-full rounded-lg border border-zinc-400/40 bg-transparent p-2";

  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-xl border border-zinc-400/30 p-5"
    >
      <h2 className="text-xl font-semibold">
        {editing ? "Sửa giao dịch" : "Thêm giao dịch"}
      </h2>

      {transaction && (
        <input
          type="hidden"
          name="id"
          value={transaction.id}
        />
      )}

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-type`}>
          Loại giao dịch
        </label>

        <select
          id={`${prefix}-type`}
          name="type"
          defaultValue={values.type ?? "EXPENSE"}
          className={inputClass}
          aria-invalid={Boolean(errors.type)}
          aria-describedby={
            errors.type ? `${prefix}-type-error` : undefined
          }
        >
          <option value="EXPENSE">Chi tiêu</option>
          <option value="INCOME">Thu nhập</option>
        </select>

        <FieldError
          id={`${prefix}-type-error`}
          messages={errors.type}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-amount`}>
          Số tiền (VND)
        </label>

        <input
          id={`${prefix}-amount`}
          name="amount"
          inputMode="numeric"
          defaultValue={values.amount ?? ""}
          placeholder="50000"
          className={inputClass}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={
            errors.amount ? `${prefix}-amount-error` : undefined
          }
        />

        <FieldError
          id={`${prefix}-amount-error`}
          messages={errors.amount}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-description`}>
          Mô tả
        </label>

        <input
          id={`${prefix}-description`}
          name="description"
          defaultValue={values.description ?? ""}
          className={inputClass}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? `${prefix}-description-error`
              : undefined
          }
        />

        <FieldError
          id={`${prefix}-description-error`}
          messages={errors.description}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-category`}>
          Danh mục
        </label>

        <select
          id={`${prefix}-category`}
          name="category"
          defaultValue={values.category ?? "FOOD"}
          className={inputClass}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={
            errors.category
              ? `${prefix}-category-error`
              : undefined
          }
        >
          {Object.values(Category).map((category) => (
            <option key={category} value={category}>
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>

        <FieldError
          id={`${prefix}-category-error`}
          messages={errors.category}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-date`}>
          Ngày giao dịch
        </label>

        <input
          id={`${prefix}-date`}
          name="date"
          type="date"
          defaultValue={values.date ?? ""}
          className={inputClass}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={
            errors.date ? `${prefix}-date-error` : undefined
          }
        />

        <FieldError
          id={`${prefix}-date-error`}
          messages={errors.date}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-700 p-3 font-medium text-white disabled:opacity-50"
      >
        {pending
          ? "Đang xử lý..."
          : editing
            ? "Lưu thay đổi"
            : "Thêm giao dịch"}
      </button>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={state.ok ? "text-green-600" : "text-red-600"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}