"use client";

import { useActionState } from "react"; // react hook: quản lý state đc return từ action

import {
  Category,
} from "@/generated/prisma/enums";

import { createTransaction } from "./actions";

const CATEGORY_LABELS: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  ENTERTAINMENT: "Giải trí",
  SHOPPING: "Mua sắm",
  BILLS: "Hóa đơn",
  SALARY: "Lương",
  INVESTMENT: "Đầu tư",
  OTHER: "Khác",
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
    <p
      id={id}
      role="alert"
      className="text-sm text-red-600"
    >
      {messages[0]}
    </p>
  );
}

export function TransactionForm() {
  const [state, formAction, pending] =
    useActionState(createTransaction, {});

  const {
    values = {},
    errors = {},
  } = state;

  const inputClass =
    "w-full rounded-lg border border-zinc-400/40 bg-transparent p-2";

  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-xl border border-zinc-400/30 p-5"
    >
      <h2 className="text-xl font-semibold">
        Thêm giao dịch
      </h2>

      <div className="grid gap-1">
        <label htmlFor="type">Loại giao dịch</label>

        <select
          id="type"
          name="type"
          defaultValue={values.type ?? "EXPENSE"}
          className={inputClass}
          aria-invalid={Boolean(errors.type)}
          aria-describedby={
            errors.type ? "type-error" : undefined
          }
        >
          <option value="EXPENSE">Chi tiêu</option>
          <option value="INCOME">Thu nhập</option>
        </select>

        <FieldError
          id="type-error"
          messages={errors.type}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="amount">Số tiền (VND)</label>

        <input
          id="amount"
          name="amount"
          inputMode="numeric"
          defaultValue={values.amount ?? ""}
          placeholder="50000"
          className={inputClass}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={
            errors.amount ? "amount-error" : undefined
          }
        />

        <FieldError
          id="amount-error"
          messages={errors.amount}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="description">Mô tả</label>

        <input
          id="description"
          name="description"
          defaultValue={values.description ?? ""}
          placeholder="Ăn trưa"
          className={inputClass}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? "description-error"
              : undefined
          }
        />

        <FieldError
          id="description-error"
          messages={errors.description}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="category">Danh mục</label>

        <select
          id="category"
          name="category"
          defaultValue={values.category ?? "FOOD"}
          className={inputClass}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={
            errors.category ? "category-error" : undefined
          }
        >
          {Object.values(Category).map((category) => (
            <option
              key={category}
              value={category}
            >
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>

        <FieldError
          id="category-error"
          messages={errors.category}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="date">Ngày giao dịch</label>

        <input
          id="date"
          name="date"
          type="date"
          defaultValue={values.date ?? ""}
          className={inputClass}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={
            errors.date ? "date-error" : undefined
          }
        />

        <FieldError
          id="date-error"
          messages={errors.date}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-700 p-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? "Đang thêm..." : "Thêm giao dịch"}
      </button>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={
            state.ok
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {state.message}
        </p>
      )}
    </form>
  );
}