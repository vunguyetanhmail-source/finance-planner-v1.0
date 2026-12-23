"use client";

import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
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
    <p id={id} role="alert" className="text-sm text-status-error">
      {messages[0]}
    </p>
  );
}

const EMPTY_VALUES = {
  type: "EXPENSE",
  amount: "",
  description: "",
  category: "FOOD",
  date: "",
};

export function TransactionForm({ transaction }: Props) {
  const editing = Boolean(transaction);

const [values, setValues] = useState({
  type: transaction?.values.type ?? EMPTY_VALUES.type,
  amount: transaction?.values.amount ?? EMPTY_VALUES.amount,
  description: transaction?.values.description ?? EMPTY_VALUES.description,
  category: transaction?.values.category ?? EMPTY_VALUES.category,
  date: transaction?.values.date ?? EMPTY_VALUES.date,
});

function setField(
  field: keyof typeof EMPTY_VALUES,
  value: string,
) {
  setValues((previous) => ({
    ...previous,
    [field]: value,
  }));
}

const [state, formAction, pending] = useActionState(
  async (previous: FormState, formData: FormData) => {
    const action = editing
      ? updateTransaction
      : createTransaction;

    const result = await action(previous, formData);

    if (result.ok) {
      toast.success(result.message ?? "Thao tác thành công");

      if (!editing) {
        setValues({ ...EMPTY_VALUES });
      }

      void notifySavingsMilestones();
    } else if (result.message) {
      toast.error(result.message);
    } else if (result.errors) {
      toast.error("Vui lòng kiểm tra dữ liệu đã nhập.");
    }

    return result;
  },
  {},
);

const prefix = useId();
const errors = state.errors ?? {};

  // Truyền thẳng action={formAction} thì React tự reset form sau khi action chạy xong,
  // khiến <select> về giá trị mặc định dù state không đổi. Tự gửi form để tránh reset.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  const inputClass =
    "w-full rounded-lg border border-input bg-background p-2 text-foreground";

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${prefix}-heading`}
      className="grid gap-4 rounded-xl border border-zinc-400/30 p-5"
    >
      <h2 id={`${prefix}-heading`} className="text-xl font-semibold">
        {editing ? "Sửa giao dịch" : "Thêm giao dịch"}
      </h2>
      <p className="text-sm">Các trường đều bắt buộc.</p>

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
          aria-required="true"
          value={values.type}
          onChange={(event) => setField("type", event.target.value)}
          disabled={pending}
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
          aria-required="true"
          inputMode="numeric"
          value={values.amount}
          onChange={(event) => setField("amount", event.target.value)}
          disabled={pending}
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
          aria-required="true"
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          disabled={pending}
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
          aria-required="true"
          value={values.category}
          onChange={(event) => setField("category", event.target.value)}
          disabled={pending}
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
          aria-required="true"
          type="date"
          value={values.date}
          onChange={(event) => setField("date", event.target.value)}
          disabled={pending}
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
          className={state.ok ? "text-status-success" : "text-status-error"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}